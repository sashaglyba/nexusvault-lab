const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const db = require('../db/database');
const secrets = require('../config/secrets');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function weakHash(password) {
  return crypto.createHash('md5').update(password).digest('hex');
}

router.get('/register', (req, res) => {
  res.render('register', { title: 'Регистрация', error: null });
});

router.post('/register', (req, res) => {
  const { username, email, password, confirm_password } = req.body;

  if (!username || !email || !password) {
    return res.render('register', { title: 'Регистрация', error: 'Заполните все поля' });
  }

  if (password !== confirm_password) {
    return res.render('register', { title: 'Регистрация', error: 'Пароли не совпадают' });
  }

  if (password.length < 3) {
    return res.render('register', { title: 'Регистрация', error: 'Пароль слишком короткий (мин. 3 символа)' });
  }

  try {
    const hash = weakHash(password);
    db.prepare('INSERT INTO users (username, email, password_hash, credits) VALUES (?, ?, ?, ?)')
      .run(username, email, hash, 1000);

    res.redirect('/login?success=registered');
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.render('register', { title: 'Регистрация', error: 'Пользователь уже существует' });
    }
    return res.render('register', { title: 'Регистрация', error: 'Ошибка регистрации' });
  }
});

router.get('/login', (req, res) => {
  res.render('login', {
    title: 'Вход',
    error: req.query.error,
    success: req.query.success
  });
});

// VULN-001: Нет rate limiting — можно брутфорсить пароли
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const hash = weakHash(password);

  const user = db.prepare('SELECT * FROM users WHERE username = ? AND password_hash = ?')
    .get(username, hash);

  if (!user) {
    return res.render('login', { title: 'Вход', error: 'Неверный логин или пароль', success: null });
  }

  // VULN-008: Session fixation — принимаем session ID от клиента
  const sessionId = req.body.session_id || req.sessionID;

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role, email: user.email },
    secrets.JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.cookie('token', token, {
    httpOnly: false,
    secure: false,
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000
  });

  res.cookie('session_id', sessionId, { httpOnly: false });
  res.redirect('/dashboard');
});

router.post('/logout', requireAuth, (req, res) => {
  res.clearCookie('token');
  res.redirect('/');
});

module.exports = router;
