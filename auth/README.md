# NOVA Discord OAuth2

Сайт остаётся на GitHub Pages. Авторизация выполняется отдельным Cloudflare Worker, чтобы Discord Client Secret никогда не попадал в HTML или JavaScript.

## Что уже подключено

- Кнопка «Войти через Discord» и отображение имени/аватара после входа — в корневом `index.html`.
- OAuth2 Authorization Code flow со scope `identify`.
- Проверка случайного OAuth state через HttpOnly cookie.
- Подписанная HMAC-сессия на 7 дней. В ней только публичный профиль Discord; Discord access token не сохраняется.
- API `/api/me` с проверкой подписи и CORS только для сайта NOVA.

## Что нужно сделать один раз в своих аккаунтах

### 1. Создать Discord OAuth2 приложение

Открой https://discord.com/developers/applications и создай приложение NOVA (или выбери уже существующее).

В разделе **OAuth2 → General** скопируй:
- Client ID
- Client Secret (нажимай Reset Secret, если старый уже раскрывался)

В **Redirects** добавь точный адрес после создания Worker:
`https://nova-discord-auth.<твой-subdomain>.workers.dev/auth/callback`

Не публикуй Client Secret и не добавляй его в `index.html`.

### 2. Создать Cloudflare Worker

Открой https://dash.cloudflare.com/ → **Workers & Pages** → **Create** → **Worker**.
Назови его `nova-discord-auth`.

Загрузи содержимое файла `auth/worker.js` как Worker code и нажми Deploy. Адрес будет вида:
`https://nova-discord-auth.<твой-subdomain>.workers.dev`

Можно также развернуть через Wrangler из каталога `auth`:
```bash
npm install -g wrangler
wrangler login
wrangler deploy
```

### 3. Добавить Variables and Secrets в настройках Worker

В **Settings → Variables and Secrets** задай:

| Имя | Значение |
|---|---|
| `DISCORD_CLIENT_ID` | Client ID из Discord Developer Portal |
| `DISCORD_CLIENT_SECRET` | Client Secret — именно Secret |
| `SESSION_SECRET` | Случайная строка не короче 32 символов |
| `SITE_URL` | `https://kurayami-creator-down.github.io/astrion/` |
| `SITE_ORIGIN` | `https://kurayami-creator-down.github.io` |
| `REDIRECT_URI` | Полный URL Worker callback, включая `/auth/callback` |

Для `DISCORD_CLIENT_SECRET` и `SESSION_SECRET` выбери тип **Secret**, а не обычную переменную.
После изменения переменных сделай Redeploy Worker.

Сгенерировать SESSION_SECRET можно командой:
```bash
openssl rand -hex 32
```

### 4. Указать адрес Worker на сайте

В `index.html` найди:
```js
const NOVA_AUTH_BASE = "https://nova-auth.YOUR-SUBDOMAIN.workers.dev";
```
Замени на точный адрес своего Worker, например:
```js
const NOVA_AUTH_BASE = "https://nova-discord-auth.<твой-subdomain>.workers.dev";
```
Сохрани файл. GitHub Pages обновит сайт автоматически.

## Проверка

1. Открой сайт по HTTPS.
2. Нажми «Войти через Discord».
3. Разреши доступ к базовой информации профиля.
4. После возврата на сайт должны появиться имя и аватар.
5. Нажми «Выйти», чтобы удалить локальную сессию из текущей вкладки.

## Ограничения текущей версии

Авторизация получает только Discord ID, имя и аватар (scope `identify`). Она **не проверяет членство на сервере NOVA и не читает роли**. Для этого понадобится отдельно включить проверку участника сервера через защищённый bot token на стороне Worker. Токен бота нельзя помещать в браузерный код.
