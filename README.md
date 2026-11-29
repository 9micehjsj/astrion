# ASTRION

Стартовая версия космической социальной платформы на Node.js, Express, Socket.IO и PostgreSQL.

## Запуск локально
1. Установи Node.js 20+.
2. Скопируй .env.example в .env.
3. Создай PostgreSQL базу и укажи DATABASE_URL; задай длинный случайный JWT_SECRET.
4. Выполни npm install и npm start.
5. Открой http://localhost:3000.

## Render
Build command: npm install
Start command: npm start
Environment: DATABASE_URL, JWT_SECRET, NODE_ENV=production.

Не загружай .env в GitHub.

## Текущий статус
Реализованы базовый интерфейс, API регистрации/входа с bcrypt и JWT, схема PostgreSQL и защищённое Socket.IO-подключение. Создание планет/орбит, приглашения, загрузка истории, членство и полноценная отправка сообщений из интерфейса — следующие этапы разработки. Не считай демонстрационный интерфейс завершённым продуктом.
