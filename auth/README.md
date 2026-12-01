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
const NOVA_AUTH_BASE = "https://nova-discord-auth.<твой-subdomain>.workers.dev";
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


## Если кнопка входа не работает

В текущем `index.html` адрес Worker намеренно оставлен как шаблон:
`https://nova-discord-auth.YOUR-SUBDOMAIN.workers.dev`.
Пока вместо `YOUR-SUBDOMAIN` не указан реальный Cloudflare subdomain, кнопка входа остаётся отключённой. После замены адреса закоммить обновлённый `index.html` в GitHub.

Проверь, что все адреса совпадают символ в символ:

- Discord Developer Portal → OAuth2 → Redirects:
  `https://nova-discord-auth.<твой-subdomain>.workers.dev/auth/callback`
- Worker variable `REDIRECT_URI`: тот же полный callback URL.
- Worker variable `SITE_URL`: `https://kurayami-creator-down.github.io/astrion/`
- Worker variable `SITE_ORIGIN`: `https://kurayami-creator-down.github.io`
- В `index.html` переменная `NOVA_AUTH_BASE`: только базовый URL Worker, без `/auth/login` и без завершающего пути.

В Cloudflare у Worker должны быть заданы `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `SESSION_SECRET`, `SITE_URL`, `SITE_ORIGIN` и `REDIRECT_URI`. Client Secret и SESSION_SECRET добавляй как Secret. После изменения настроек выполни Deploy/Redeploy.

Для быстрой диагностики открой в браузере базовый адрес Worker. Ответ `NOVA OAuth worker is running.` означает, что Worker доступен. Затем открой `<адрес-worker>/auth/login`: браузер должен перейти на страницу авторизации Discord. Если Worker показывает список отсутствующих переменных, сначала добавь их в Cloudflare.

Важно: вход на сайт сейчас подтверждает только личность Discord-пользователя. Он не подтверждает, что пользователь состоит на сервере NOVA, и не выдаёт роли.
