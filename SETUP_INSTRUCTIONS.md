# Инструкции по настройке и запуску

## ✅ Что уже создано

### Конфигурация проекта
- ✅ `package.json` - все зависимости и скрипты
- ✅ `next.config.js` - конфигурация Next.js
- ✅ `tsconfig.json` - настройки TypeScript
- ✅ `tailwind.config.ts` - конфигурация Tailwind CSS
- ✅ `docker-compose.yml` - PostgreSQL, Redis, MinIO
- ✅ `.env.example` - шаблон переменных окружения
- ✅ `.gitignore` - правила игнорирования файлов

### База данных
- ✅ `prisma/schema.prisma` - полная схема БД со всеми моделями
- ✅ `prisma/seed.ts` - данные для тестирования (5 пользователей, видео, конкурсы)

### Backend библиотеки
- ✅ `lib/db.ts` - Prisma клиент
- ✅ `lib/auth.ts` - Auth.js конфигурация
- ✅ `lib/auth-helpers.ts` - хелперы авторизации
- ✅ `lib/rbac.ts` - система ролей и прав доступа
- ✅ `lib/validation.ts` - Zod схемы валидации
- ✅ `lib/storage.ts` - абстракция хранилища (local/S3)
- ✅ `lib/ffmpeg.ts` - транскодинг видео в HLS
- ✅ `lib/queue.ts` - BullMQ очереди
- ✅ `lib/email.ts` - отправка email
- ✅ `lib/audit.ts` - логирование действий
- ✅ `lib/logger.ts` - Pino логгер
- ✅ `lib/utils.ts` - вспомогательные функции

### API маршруты
- ✅ `app/api/auth/[...nextauth]/route.ts` - NextAuth обработчик
- ✅ `app/api/auth/signup/route.ts` - регистрация

### Страницы
- ✅ `app/page.tsx` - главная страница
- ✅ `app/layout.tsx` - корневой layout
- ✅ `app/auth/signin/page.tsx` - вход
- ✅ `app/auth/signup/page.tsx` - регистрация
- ✅ `app/competitions/page.tsx` - список конкурсов
- ✅ `app/competition/[id]/page.tsx` - страница конкурса
- ✅ `app/video/[id]/page.tsx` - просмотр видео
- ✅ `app/upload/page.tsx` - загрузка видео
- ✅ `app/not-found.tsx` - 404 страница

### UI компоненты
- ✅ `components/navbar.tsx` - навигация
- ✅ `components/ui/button.tsx` - кнопка
- ✅ `components/ui/input.tsx` - поле ввода
- ✅ `components/ui/card.tsx` - карточка
- ✅ `components/ui/label.tsx` - метка

### Стили
- ✅ `app/globals.css` - глобальные стили и CSS переменные

### Воркеры
- ✅ `scripts/transcoder.worker.ts` - обработчик транскодинга видео

### Тестирование
- ✅ `playwright.config.ts` - конфигурация Playwright
- ✅ `tests/e2e/homepage.spec.ts` - тесты главной страницы
- ✅ `tests/e2e/auth.spec.ts` - тесты авторизации

### Документация
- ✅ `README.md` - полная документация проекта

## 🚀 Быстрый старт

### 1. Установка зависимостей

```bash
cd /project/workspace/jackbox-bot
npm install
```

### 2. Настройка окружения

```bash
cp .env.example .env
```

Отредактируйте `.env` если нужно (по умолчанию настроено для локальной разработки).

### 3. Запуск инфраструктуры

```bash
docker compose up -d
```

Проверьте что контейнеры запущены:
```bash
docker compose ps
```

### 4. Инициализация базы данных

```bash
# Генерация Prisma клиента
npm run prisma:generate

# Применение миграций
npm run prisma:migrate

# Загрузка тестовых данных
npm run seed
```

### 5. Запуск приложения

Откройте **два терминала**:

**Терминал 1** - веб-сервер:
```bash
npm run dev
```

**Терминал 2** - воркер транскодинга:
```bash
npm run worker
```

### 6. Открыть в браузере

```
http://localhost:3000
```

## 🧪 Тестовые аккаунты

| Роль | Email | Пароль |
|------|-------|--------|
| Admin | admin@demo.test | Passw0rd! |
| Moderator | mod@demo.test | Passw0rd! |
| Judge | judge@demo.test | Passw0rd! |
| Organizer | org@demo.test | Passw0rd! |
| Participant | user@demo.test | Passw0rd! |

## ✅ Проверка работоспособности

1. **Гостевой доступ**: Откройте главную страницу без входа - должны быть видны видео
2. **Регистрация**: Зарегистрируйте нового пользователя
3. **Вход**: Войдите с тестовым аккаунтом
4. **Конкурсы**: Перейдите на страницу конкурсов
5. **Просмотр видео**: Кликните на любое видео

## 📝 Дополнительные команды

### Проверка кода
```bash
# TypeScript type checking
npm run typecheck

# ESLint
npm run lint

# Prettier formatting
npm run format
```

### База данных
```bash
# Открыть Prisma Studio (GUI для БД)
npm run prisma:studio

# Создать новую миграцию
npm run prisma:migrate

# Сбросить БД и пересоздать
npx prisma migrate reset
```

### Тестирование
```bash
# Запуск E2E тестов
npm run test:e2e

# Запуск с UI
npm run test:ui
```

## 🐛 Troubleshooting

### Ошибка подключения к PostgreSQL
```bash
# Проверьте что Docker контейнеры запущены
docker compose ps

# Перезапустите контейнеры
docker compose restart postgres
```

### Ошибка FFmpeg
```bash
# macOS
brew install ffmpeg

# Ubuntu/Debian
sudo apt-get install ffmpeg

# Или отключите транскодинг в .env
ENABLE_HLS_TRANSCODING=false
```

### Ошибки TypeScript
```bash
# Переустановите зависимости
rm -rf node_modules package-lock.json
npm install
npm run prisma:generate
```

### Порты заняты
Измените порты в `docker-compose.yml` и `.env` если 5432, 6379 или 9000 уже используются.

## 📊 Структура MVP

### Реализованные функции
- ✅ Гостевой просмотр публичных видео
- ✅ Регистрация и вход (email + пароль)
- ✅ Главная страница с видео и конкурсами
- ✅ Страница конкурса с категориями
- ✅ Страница просмотра видео
- ✅ Форма загрузки видео (UI)
- ✅ RBAC система с 6 ролями
- ✅ База данных со всеми моделями
- ✅ Seed данные для тестирования
- ✅ Docker инфраструктура
- ✅ Воркер транскодинга (BullMQ)
- ✅ E2E тесты

### Что требует доработки для production
- ⚠️ Полная реализация загрузки видео (chunked upload)
- ⚠️ Интеграция HLS плеера (hls.js)
- ⚠️ Система комментариев
- ⚠️ Судейская система с оценками
- ⚠️ Админ-панель модерации
- ⚠️ Система репортов
- ⚠️ Email верификация (настройка SMTP)
- ⚠️ 2FA для модераторов
- ⚠️ i18n переключатель языков
- ⚠️ SEO оптимизация (sitemap, robots.txt)
- ⚠️ Больше E2E тестов

## 🎯 Следующие шаги

1. Установите зависимости и запустите проект локально
2. Протестируйте основные функции
3. При необходимости доработайте недостающие API endpoints
4. Настройте production окружение (см. README.md)

## 📞 Поддержка

Все инструкции по настройке, API и deployment находятся в главном `README.md`.
