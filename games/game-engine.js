const GAMES = [
  {
    id: 'sqli',
    title: 'SQL Injection Shield',
    vuln: 'VULN-003',
    description: 'Параметризуй запрос, чтобы остановить инъекцию',
    question: 'Как правильно передать username в SQL-запрос?',
    options: [
      { text: "query = `SELECT * FROM users WHERE username = '${input}'`", correct: false },
      { text: "db.prepare('SELECT * FROM users WHERE username LIKE ?').all('%' + input + '%')", correct: true },
      { text: "query = 'SELECT * FROM users WHERE username = ' + escapeHtml(input)", correct: false },
      { text: "db.exec('SELECT * FROM users WHERE username = ' + input)", correct: false }
    ],
    fix: 'Prepared statements (параметризованные запросы) отделяют данные от кода SQL.'
  },
  {
    id: 'xss',
    title: 'XSS Firewall',
    vuln: 'VULN-002',
    description: 'Защити профиль от внедрения скриптов',
    question: 'Как безопасно вывести пользовательский bio в EJS?',
    options: [
      { text: '<%- user.bio %>', correct: false },
      { text: '<%= user.bio %>', correct: true },
      { text: '<script><%= user.bio %></script>', correct: false },
      { text: 'document.innerHTML = user.bio', correct: false }
    ],
    fix: '<%= %> автоматически экранирует HTML. Дополнительно используйте CSP.'
  },
  {
    id: 'idor',
    title: 'IDOR Gatekeeper',
    vuln: 'VULN-006',
    description: 'Добавь проверку владельца заметки',
    question: 'Какая проверка нужна для приватных заметок?',
    options: [
      { text: 'Проверить только что note существует', correct: false },
      { text: 'note.user_id === req.user.id || req.user.role === "admin"', correct: true },
      { text: 'Проверить что note.id > 0', correct: false },
      { text: 'Скрыть API endpoint', correct: false }
    ],
    fix: 'Каждый запрос к объекту должен проверять ownership или роль.'
  },
  {
    id: 'jwt',
    title: 'JWT Fortress',
    vuln: 'VULN-005',
    description: 'Укрепи систему токенов',
    question: 'Как правильно хранить JWT-секрет?',
    options: [
      { text: "const SECRET = 'nexus123' в config/secrets.js", correct: false },
      { text: 'process.env.JWT_SECRET с длиной ≥ 32 байт', correct: true },
      { text: 'Секрет = username пользователя', correct: false },
      { text: 'Без секрета, только base64', correct: false }
    ],
    fix: 'Секрет из env, httpOnly cookie, sameSite strict, только HS256.'
  },
  {
    id: 'crypto',
    title: 'Crypto Vault',
    vuln: 'VULN-004',
    description: 'Замени слабый MD5 на надёжный алгоритм',
    question: 'Как правильно хешировать пароли в Node.js?',
    options: [
      { text: 'crypto.createHash("md5").update(password).digest("hex")', correct: false },
      { text: 'crypto.createHash("sha1").update(password).digest("hex")', correct: false },
      { text: 'await bcrypt.hash(password, 12)', correct: true },
      { text: 'password.toString("base64")', correct: false }
    ],
    fix: 'bcrypt/argon2id с солью и cost factor ≥ 12.'
  },
  {
    id: 'logic',
    title: 'Logic Labyrinth',
    vuln: 'VULN-007',
    description: 'Закрой дыру с отрицательными переводами',
    question: 'Какая валидация нужна для amount в переводе?',
    options: [
      { text: 'Проверить что amount !== 0', correct: false },
      { text: 'amount > 0 && Number.isInteger(amount) && amount <= MAX_TRANSFER', correct: true },
      { text: 'Проверить что amount — строка', correct: false },
      { text: 'Никакой, parseInt достаточно', correct: false }
    ],
    fix: 'Валидируй бизнес-правила на сервере: amount > 0, лимиты, целые числа.'
  },
  {
    id: 'upload',
    title: 'Upload Guardian',
    vuln: 'VULN-009',
    description: 'Защити файловую систему от вредоносных загрузок',
    question: 'Как безопасно сохранить загруженный файл?',
    options: [
      { text: 'Сохранить с оригинальным именем в public/', correct: false },
      { text: 'UUID-имя + whitelist MIME + хранение вне webroot', correct: true },
      { text: 'Проверить только расширение .exe', correct: false },
      { text: 'Доверять Content-Type от клиента', correct: false }
    ],
    fix: 'Генерируй имена, проверяй magic bytes, whitelist расширений.'
  },
  {
    id: 'cmdi',
    title: 'Command Blocker',
    vuln: 'VULN-010',
    description: 'Убери shell из обработки файлов',
    question: 'Как безопасно получить размер файла?',
    options: [
      { text: "exec(`file '${filename}'`)", correct: false },
      { text: 'fs.statSync(safePath).size', correct: true },
      { text: "exec('du ' + filename)", correct: false },
      { text: 'eval("fs.stat_" + filename)', correct: false }
    ],
    fix: 'Никогда не передавай пользовательский ввод в shell. Используй API ОС/Node.'
  },
  {
    id: 'ratelimit',
    title: 'Brute Force Barrier',
    vuln: 'VULN-001',
    description: 'Ограничь попытки входа',
    question: 'Как защитить /login от brute-force?',
    options: [
      { text: 'Увеличить timeout ответа', correct: false },
      { text: 'express-rate-limit: 5 попыток за 15 минут', correct: true },
      { text: 'Скрыть форму логина', correct: false },
      { text: 'Логировать неудачные попытки без блокировки', correct: false }
    ],
    fix: 'Rate limiting + CAPTCHA + bcrypt + мониторинг аномалий.'
  },
  {
    id: 'session',
    title: 'Session Shield',
    vuln: 'VULN-008',
    description: 'Настрой безопасные cookie и сессии',
    question: 'Какие флаги нужны для auth cookie?',
    options: [
      { text: 'httpOnly: false, secure: false', correct: false },
      { text: 'httpOnly: true, secure: true, sameSite: strict', correct: true },
      { text: 'Только maxAge: 1 год', correct: false },
      { text: 'Хранить в localStorage', correct: false }
    ],
    fix: 'httpOnly + secure + sameSite, ротация session ID после логина.'
  }
];

function getGame(id) {
  return GAMES.find(g => g.id === id);
}

function getAllGames() {
  return GAMES;
}

module.exports = { GAMES, getGame, getAllGames };
