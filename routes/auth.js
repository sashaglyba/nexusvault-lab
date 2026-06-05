const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const db = require('../db/database');
const secrets = require('../config/secrets');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: 'Слишком много попыток. Подождите 15 минут.' },
  standardHeaders: true,
  legacyHeaders: false
});

router.get('/register', (req, res) => {
  res.render('register', { title: 'Регистрация', error: null });
});

router.post('/register', async (req, res) => {
  const { username, email, password, confirm_password } = req.body;

  if (!username || !email || !password) {
    return res.render('register', { title: 'Регистрация', error: 'Заполните все поля' });
  }

  if (password !== confirm_password) {
    return res.render('register', { title: 'Регистрация', error: 'Пароли не совпадают' });
  }

  if (password.length < 8) {
    return res.render('register', { title: 'Регистрация', error: 'Пароль должен быть ≥ 8 символов' });
  }

  try {
    const hash = await bcrypt.hash(password, 12);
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

router.post('/login', loginLimiter, async (req, res) => {
  const { username, password } = req.body;

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);

  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.render('login', { title: 'Вход', error: 'Неверный логин или пароль', success: null });
  }

  req.session.regenerate((err) => {
    if (err) {
      return res.render('login', { title: 'Вход', error: 'Ошибка сессии', success: null });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, email: user.email },
      secrets.JWT_SECRET,
      { expiresIn: '1h', algorithm: 'HS256' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 1000
    });

    res.redirect('/dashboard');
  });
});

router.post('/logout', requireAuth, (req, res) => {
  res.clearCookie('token');
  req.session.destroy();
  res.redirect('/');
});

module.exports = router;
