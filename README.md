# Мониторинг пользователей — группа 2

Учебный монорепозиторий: React + TypeScript (Vite), NestJS и PostgreSQL. Здесь находится каркас проекта; страницы, API и бизнес-логику студенты реализуют по своим задачам.

## Запуск

Нужен Node.js 24.22.3 или новее и доступ к отдельной базе PostgreSQL для группы 2. Данные подключения выдаёт руководитель лично. Не добавляйте `.env` и пароли в Git.

```bash
npm install
cp apps/backend/.env.example apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env
```

В `apps/backend/.env` укажите `DATABASE_URL` своей группы и пароли для начальных пользователей. Затем один раз выполните миграцию и заполнение базы:

```bash
npm run db:migration:run -w backend
npm run db:seed -w backend
```

Запускайте приложения в двух терминалах:

```bash
npm run start:dev -w backend
npm run dev -w frontend
```

## Где работать

- `apps/frontend/src/pages` — страницы и маршруты.
- `apps/frontend/src/modules/auth`, `users`, `events`, `sessions` — функциональные части фронтенда.
- `apps/frontend/src/shared` — общие компоненты, API-клиент и настройки.
- `apps/backend/src/modules/auth`, `users`, `events`, `sessions` — API и бизнес-логика бэкенда.
- `apps/backend/src/database` — подключение, миграции и начальные данные PostgreSQL.

## Git

Основа командной работы — ветка `dev`. На основную задачу Jira создавайте одну личную ветку, например:

```bash
git fetch origin
git switch -c feature/TASK-N-login origin/dev
```

Все подзадачи одной задачи Jira можно выполнить в этой ветке. Пушьте личную ветку и открывайте Pull Request в `dev`. После проверки руководитель сливает изменения в `dev`, а готовый этап — в `master`.

Перед Pull Request проверьте сборку нужного приложения: `npm run build -w frontend` или `npm run build -w backend`.
