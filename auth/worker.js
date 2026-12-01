const encoder = new TextEncoder();

function b64url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replaceAll("+", "-").replaceAll("/", "_");
}
function fromB64url(value) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - base64.length % 4) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}
function jsonResponse(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers": "Authorization, Content-Type",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Vary": "Origin"
    }
  });
}
function htmlError(message) {
  return new Response(`<!doctype html><meta charset="utf-8"><title>NOVA Login</title><body style="background:#090811;color:#f7f5ff;font:16px system-ui;padding:40px"><h2>Не удалось войти в NOVA</h2><p>${message}</p><p>Вернись на сайт и попробуй ещё раз.</p></body>`, {
    status: 400,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
  });
}
function cookieValue(request, name) {
  const header = request.headers.get("Cookie") || "";
  const found = header.split(";").map((part) => part.trim()).find((part) => part.startsWith(name + "="));
  return found ? decodeURIComponent(found.slice(name.length + 1)) : "";
}
async function hmacKey(secret) {
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
async function signSession(user, secret) {
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    user,
    iat: now,
    exp: now + 60 * 60 * 24 * 7
  };
  const encoded = b64url(encoder.encode(JSON.stringify(payload)));
  const signature = await crypto.subtle.sign("HMAC", await hmacKey(secret), encoder.encode(encoded));
  return encoded + "." + b64url(new Uint8Array(signature));
}
async function verifySession(token, secret) {
  if (!token || token.length > 6000) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, signature] = parts;
  const key = await hmacKey(secret);
  const valid = await crypto.subtle.verify("HMAC", key, fromB64url(signature), encoder.encode(payload));
  if (!valid) return null;
  const data = JSON.parse(new TextDecoder().decode(fromB64url(payload)));
  if (!data.exp || data.exp < Math.floor(Date.now() / 1000)) return null;
  return data;
}
function required(env) {
  const missing = ["DISCORD_CLIENT_ID", "DISCORD_CLIENT_SECRET", "SESSION_SECRET", "SITE_URL", "SITE_ORIGIN", "REDIRECT_URI"]
    .filter((key) => !env[key]);
  return missing;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = env.SITE_ORIGIN || "https://kurayami-creator-down.github.io";
    const missing = required(env);
    if (missing.length) return htmlError("Не настроены параметры Worker: " + missing.join(", "));

    if (request.method === "OPTIONS" && url.pathname.startsWith("/api/")) {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": origin,
          "Access-Control-Allow-Headers": "Authorization, Content-Type",
          "Access-Control-Allow-Methods": "GET, OPTIONS",
          "Access-Control-Max-Age": "86400",
          "Vary": "Origin"
        }
      });
    }

    if (url.pathname === "/auth/login" && request.method === "GET") {
      const stateBytes = crypto.getRandomValues(new Uint8Array(32));
      const state = b64url(stateBytes);
      const authorize = new URL("https://discord.com/oauth2/authorize");
      authorize.searchParams.set("client_id", env.DISCORD_CLIENT_ID);
      authorize.searchParams.set("redirect_uri", env.REDIRECT_URI);
      authorize.searchParams.set("response_type", "code");
      authorize.searchParams.set("scope", "identify");
      authorize.searchParams.set("state", state);
      return new Response(null, {
        status: 302,
        headers: {
          "Location": authorize.toString(),
          "Set-Cookie": "nova_oauth_state=" + encodeURIComponent(state) + "; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600",
          "Cache-Control": "no-store"
        }
      });
    }

    if (url.pathname === "/auth/callback" && request.method === "GET") {
      const code = url.searchParams.get("code");
      const state = url.searchParams.get("state");
      const savedState = cookieValue(request, "nova_oauth_state");
      if (!code || !state || !savedState || state !== savedState) {
        return htmlError("Проверка OAuth state не прошла. Запусти вход ещё раз.");
      }
      const clearState = "nova_oauth_state=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0";
      const tokenResponse = await fetch("https://discord.com/api/oauth2/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: env.DISCORD_CLIENT_ID,
          client_secret: env.DISCORD_CLIENT_SECRET,
          grant_type: "authorization_code",
          code,
          redirect_uri: env.REDIRECT_URI
        })
      });
      if (!tokenResponse.ok) {
        return new Response("Discord не принял OAuth code. Проверь Client ID, Client Secret и Redirect URI.", {
          status: 502,
          headers: { "Content-Type": "text/plain; charset=utf-8", "Set-Cookie": clearState }
        });
      }
      const tokenData = await tokenResponse.json();
      const userResponse = await fetch("https://discord.com/api/users/@me", {
        headers: { Authorization: "Bearer " + tokenData.access_token }
      });
      if (!userResponse.ok) {
        return new Response("Не удалось получить профиль Discord.", {
          status: 502,
          headers: { "Content-Type": "text/plain; charset=utf-8", "Set-Cookie": clearState }
        });
      }
      const discordUser = await userResponse.json();
      const user = {
        id: discordUser.id,
        username: discordUser.username,
        global_name: discordUser.global_name || discordUser.username,
        discriminator: discordUser.discriminator,
        avatar_url: discordUser.avatar
          ? "https://cdn.discordapp.com/avatars/" + discordUser.id + "/" + discordUser.avatar + (discordUser.avatar.startsWith("a_") ? ".gif" : ".png") + "?size=128"
          : null
      };
      const session = await signSession(user, env.SESSION_SECRET);
      const destination = new URL(env.SITE_URL);
      destination.hash = "discord_session=" + encodeURIComponent(session);
      return new Response(null, {
        status: 302,
        headers: {
          "Location": destination.toString(),
          "Set-Cookie": clearState,
          "Cache-Control": "no-store",
          "Referrer-Policy": "no-referrer"
        }
      });
    }

    if (url.pathname === "/api/me" && request.method === "GET") {
      if (request.headers.get("Origin") !== origin) {
        return jsonResponse({ error: "origin_not_allowed" }, 403, origin);
      }
      const authorization = request.headers.get("Authorization") || "";
      const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
      const session = await verifySession(token, env.SESSION_SECRET);
      if (!session) return jsonResponse({ error: "not_authenticated" }, 401, origin);
      return jsonResponse({ user: session.user, expires_at: session.exp }, 200, origin);
    }

    return new Response("NOVA OAuth worker is running.", {
      status: 200,
      headers: { "Content-Type": "text/plain; charset=utf-8" }
    });
  }
};
