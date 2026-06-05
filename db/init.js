const Database = require('better-sqlite3');
const bcrypt = require('bcrypt');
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

async function hashPassword(password) {
  return bcrypt.hash(password, 12);
}

async function seed() {
  const insertUser = db.prepare(`
    INSERT INTO users (username, email, password_hash, role, credits, bio)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const users = [
    ['admin', 'admin@nexusvault.local', await hashPassword('admin123'), 'admin', 99999, 'Системный администратор NexusVault'],
    ['alice', 'alice@nexusvault.local', await hashPassword('password123'), 'user', 5000, 'Исследователь кибербезопасности'],
    ['bob', 'bob@nexusvault.local', await hashPassword('qwerty'), 'user', 2500, 'Торговец цифровыми артефактами'],
    ['eve', 'eve@nexusvault.local', await hashPassword('secret'), 'user', 100, 'Конкурент в тени']
  ];

  for (const u of users) {
    insertUser.run(...u);
  }

  const insertNote = db.prepare(`
    INSERT INTO notes (user_id, title, content, is_private)
    VALUES (?, ?, ?, ?)
  `);

  insertNote.run(1, 'Секретный ключ API', 'Ключ хранится в переменных окружения — НЕ в коде!', 1);
  insertNote.run(2, 'План атаки', 'Все уязвимости исправлены в этой ветке', 1);
  insertNote.run(2, 'Публичный блог', 'Добро пожаловать в NexusVault!', 0);
  insertNote.run(3, 'Финансы', 'Баланс: 2500 кредитов.', 1);
  insertNote.run(4, 'Обучение', 'Пройди мини-игры на /games', 1);

  const insertShop = db.prepare(`
    INSERT INTO shop_items (name, description, price, stock)
    VALUES (?, ?, ?, ?)
  `);

  insertShop.run('Firewall Shield', 'Защита от базовых атак', 500, 50);
  insertShop.run('SQL Scanner Pro', 'Инструмент для поиска инъекций', 1200, 20);
  insertShop.run('Zero-Day Exploit', 'Легендарный эксплойт', 5000, 3);
  insertShop.run('Crypto Key', 'Ключ шифрования данных', 800, 30);

  console.log('✓ База данных инициализирована (FIXED): ' + dbPath);
  console.log('  Пароли хешируются bcrypt (cost 12)');
  console.log('  Тестовые аккаунты:');
  console.log('    admin / admin123');
  console.log('    alice / password123');
  console.log('    bob / qwerty');
  console.log('    eve / secret');

  db.close();
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
