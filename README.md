# NexusVault — Личная кибер-лаборатория

Образовательная веб-платформа для практики пентеста. Содержит намеренные уязвимости для обучения.

## Быстрый старт (< 5 минут)

### Требования
- **Node.js** 18+ ([скачать](https://nodejs.org/))
- **npm** (идёт с Node.js)

### Установка и запуск

```bash
# 1. Клонировать репозиторий
git clone https://github.com/YOUR_USERNAME/nexusvault-lab.git
cd nexusvault-lab

# 2. Переключиться на уязвимую ветку
git checkout vulnerable

# 3. Установить зависимости
npm install

# 4. Инициализировать базу данных
npm run init-db

# 5. Запустить сервер
npm start
```

Откройте **http://localhost:3000**

### Тестовые аккаунты

| Логин | Пароль | Роль | Кредиты |
|-------|--------|------|---------|
| admin | admin123 | admin | 99999 |
| alice | password123 | user | 5000 |
| bob | qwerty | user | 2500 |
| eve | secret | user | 100 |

## Ветки

| Ветка | Описание |
|-------|----------|
| `vulnerable` | Уязвимая версия для практики атак |
| `fixed` | Исправленная версия + мини-игры |

```bash
# Переключиться на исправленную версию
git checkout fixed
npm install
npm run init-db
npm start
```

## Структура проекта

```
nexusvault-lab/
├── server.js           # Точка входа
├── config/secrets.js   # Конфигурация (уязвимая: секреты в коде)
├── db/                 # SQLite база данных
├── routes/             # Маршруты (auth, api, shop, files)
├── views/              # EJS-шаблоны
├── public/             # CSS, JS
├── exploits/           # PoC-скрипты для демонстрации атак
├── games/              # Мини-игры (ветка fixed)
├── REPORT.md           # Отчёт пентестера
└── README.md
```

## Уязвимости (ветка vulnerable)

| ID | Тип | Эндпоинт | Критичность |
|----|-----|----------|-------------|
| VULN-001 | No Rate Limiting | POST /login | Medium |
| VULN-002 | Stored XSS | POST /profile/update | High |
| VULN-003 | SQL Injection | GET /api/search | Critical |
| VULN-004 | Weak MD5 Hashing | auth, db | High |
| VULN-005 | JWT Weak Secret | cookies | Critical |
| VULN-006 | IDOR | GET /api/notes/:id | High |
| VULN-007 | Business Logic | POST /api/transfer | High |
| VULN-008 | Session Issues | /login | Medium |
| VULN-009 | Unsafe File Upload | POST /files/upload | High |
| VULN-010 | Command Injection | POST /files/scan | Critical |

## Запуск PoC-эксплойтов

```bash
# SQL Injection
npm run exploit:sqli

# IDOR
npm run exploit:idor

# JWT Forgery
npm run exploit:jwt

# Business Logic (отрицательный перевод)
node exploits/logic_poc.js
```

## Мини-игры (ветка fixed)

После исправления уязвимостей доступны интерактивные задания:

```
http://localhost:3000/games
```

Каждая игра — короткий квест на понимание уязвимости и способа её устранения.

## Отчёт

Полный отчёт пентеста: [REPORT.md](./REPORT.md)

## Этические рамки

⚠ **Только для локального использования!**

- Атакуйте только своё локальное приложение
- Не выносите на публичные серверы без изоляции
- Не используйте техники на чужих системах

## Технологии

- Node.js + Express
- SQLite (better-sqlite3)
- EJS templates
- JWT (jsonwebtoken)
- Multer (file uploads)
