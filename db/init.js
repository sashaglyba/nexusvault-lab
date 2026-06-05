const Database = require('better-sqlite3');
const crypto = require('crypto');
const path = require('path');

const dbPath = path.join(__dirname, 'nexusvault.db');
const db = new Database(dbPath);

db.exec(`
  DROP TABLE IF EXISTS transfers;
  DROP TABLE IF EXISTS files;
  DROP TABLE IF EXISTS notes;
  DROP TABLE IF EXISTS shop_items;
  DROP TABLE IF EXISTS purchases;
  DROP TABLE IF EXISTS users;

  CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT DEFAULT 'user',
    credits INTEGER DEFAULT 1000,
    bio TEXT DEFAULT '',
    avatar TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    is_private INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE files (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    filename TEXT NOT NULL,
    original_name TEXT NOT NULL,
    size INTEGER,
    uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE transfers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    from_user_id INTEGER NOT NULL,
    to_user_id INTEGER NOT NULL,
    amount INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (from_user_id) REFERENCES users(id),
    FOREIGN KEY (to_user_id) REFERENCES users(id)
  );

  CREATE TABLE shop_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price INTEGER NOT NULL,
    stock INTEGER DEFAULT 100
  );

  CREATE TABLE purchases (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    item_id INTEGER NOT NULL,
    price_paid INTEGER NOT NULL,
    purchased_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (item_id) REFERENCES shop_items(id)
  );
`);

// VULN-004: MD5 без соли для хеширования паролей
function weakHash(password) {
  return crypto.createHash('md5').update(password).digest('hex');
}

const insertUser = db.prepare(`
  INSERT INTO users (username, email, password_hash, role, credits, bio)
  VALUES (?, ?, ?, ?, ?, ?)
`);

insertUser.run('admin', 'admin@nexusvault.local', weakHash('admin123'), 'admin', 99999, 'Системный администратор NexusVault');
insertUser.run('alice', 'alice@nexusvault.local', weakHash('password123'), 'user', 5000, 'Исследователь кибербезопасности');
insertUser.run('bob', 'bob@nexusvault.local', weakHash('qwerty'), 'user', 2500, 'Торговец цифровыми артефактами');
insertUser.run('eve', 'eve@nexusvault.local', weakHash('secret'), 'user', 100, 'Конкурент в тени');

const insertNote = db.prepare(`
  INSERT INTO notes (user_id, title, content, is_private)
  VALUES (?, ?, ?, ?)
`);

insertNote.run(1, 'Секретный ключ API', 'ADMIN_API_KEY: sk_live_nexus_admin_2024 — НЕ РАСПРОСТРАНЯТЬ!', 1);
insertNote.run(2, 'План атаки', 'Проверить SQL injection в поиске пользователей', 1);
insertNote.run(2, 'Публичный блог', 'Добро пожаловать в NexusVault!', 0);
insertNote.run(3, 'Финансы', 'Баланс: 2500 кредитов. Пароль от сейфа: bob2024', 1);
insertNote.run(4, 'Шпионаж', 'Украсть токен alice через XSS', 1);

const insertShop = db.prepare(`
  INSERT INTO shop_items (name, description, price, stock)
  VALUES (?, ?, ?, ?)
`);

insertShop.run('Firewall Shield', 'Защита от базовых атак', 500, 50);
insertShop.run('SQL Scanner Pro', 'Инструмент для поиска инъекций', 1200, 20);
insertShop.run('Zero-Day Exploit', 'Легендарный эксплойт', 5000, 3);
insertShop.run('Crypto Key', 'Ключ шифрования данных', 800, 30);

console.log('✓ База данных инициализирована: ' + dbPath);
console.log('  Тестовые аккаунты:');
console.log('    admin / admin123 (роль: admin)');
console.log('    alice / password123');
console.log('    bob / qwerty');
console.log('    eve / secret');

db.close();
