const express = require('express');
const db = require('../db/database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const MAX_TRANSFER = 10000;

router.get('/search', (req, res) => {
  const username = (req.query.username || '').replace(/[%_\\]/g, '');

  if (username.length > 50) {
    return res.status(400).json({ error: 'Слишком длинный запрос' });
  }

  const results = db.prepare(
    'SELECT id, username, email, role, credits FROM users WHERE username LIKE ?'
  ).all('%' + username + '%');

  res.json({ success: true, count: results.length, users: results });
});

router.get('/notes/:id', requireAuth, (req, res) => {
  const noteId = parseInt(req.params.id, 10);
  if (isNaN(noteId)) {
    return res.status(400).json({ error: 'Некорректный ID' });
  }

  const note = db.prepare(
    'SELECT n.*, u.username FROM notes n JOIN users u ON n.user_id = u.id WHERE n.id = ?'
  ).get(noteId);

  if (!note) {
    return res.status(404).json({ error: 'Заметка не найдена' });
  }

  if (note.is_private && note.user_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Доступ запрещён' });
  }

  res.json({ success: true, note });
});

router.get('/users/:id/balance', requireAuth, (req, res) => {
  const userId = parseInt(req.params.id, 10);

  if (userId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Доступ запрещён' });
  }

  const user = db.prepare('SELECT id, username, credits FROM users WHERE id = ?').get(userId);
  if (!user) {
    return res.status(404).json({ error: 'Пользователь не найден' });
  }
  res.json({ success: true, user });
});

router.post('/transfer', requireAuth, (req, res) => {
  const { to_username, amount } = req.body;
  const transferAmount = parseInt(amount, 10);

  if (!to_username || !Number.isInteger(transferAmount) || transferAmount <= 0) {
    return res.status(400).json({ error: 'Сумма должна быть положительным целым числом' });
  }

  if (transferAmount > MAX_TRANSFER) {
    return res.status(400).json({ error: `Максимальный перевод: ${MAX_TRANSFER} ₡` });
  }

  const sender = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  const receiver = db.prepare('SELECT * FROM users WHERE username = ?').get(to_username);

  if (!receiver) {
    return res.status(404).json({ error: 'Получатель не найден' });
  }

  if (receiver.id === sender.id) {
    return res.status(400).json({ error: 'Нельзя переводить самому себе' });
  }

  if (sender.credits < transferAmount) {
    return res.status(400).json({ error: 'Недостаточно кредитов' });
  }

  const updateCredits = db.transaction(() => {
    db.prepare('UPDATE users SET credits = credits - ? WHERE id = ?').run(transferAmount, sender.id);
    db.prepare('UPDATE users SET credits = credits + ? WHERE id = ?').run(transferAmount, receiver.id);
    db.prepare('INSERT INTO transfers (from_user_id, to_user_id, amount) VALUES (?, ?, ?)')
      .run(sender.id, receiver.id, transferAmount);
  });

  updateCredits();

  res.json({
    success: true,
    message: `Переведено ${transferAmount} кредитов пользователю ${to_username}`,
    new_balance: sender.credits - transferAmount
  });
});

router.get('/admin/users', requireAuth, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Доступ запрещён' });
  }
  const users = db.prepare('SELECT id, username, email, role, credits FROM users').all();
  res.json({ success: true, users });
});

module.exports = router;
