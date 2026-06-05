const express = require('express');
const db = require('../db/database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/dashboard', requireAuth, (req, res) => {
  const user = db.prepare('SELECT id, username, email, role, credits, bio, avatar, created_at FROM users WHERE id = ?')
    .get(req.user.id);

  const notes = db.prepare('SELECT * FROM notes WHERE user_id = ? ORDER BY created_at DESC')
    .all(req.user.id);

  const files = db.prepare('SELECT * FROM files WHERE user_id = ? ORDER BY uploaded_at DESC')
    .all(req.user.id);

  const transfers = db.prepare(`
    SELECT t.*, u1.username as from_username, u2.username as to_username
    FROM transfers t
    JOIN users u1 ON t.from_user_id = u1.id
    JOIN users u2 ON t.to_user_id = u2.id
    WHERE t.from_user_id = ? OR t.to_user_id = ?
    ORDER BY t.created_at DESC LIMIT 10
  `).all(req.user.id, req.user.id);

  res.render('dashboard', {
    title: 'Личный кабинет',
    user,
    notes,
    files,
    transfers
  });
});

router.get('/profile/:id', requireAuth, (req, res) => {
  const profileUser = db.prepare('SELECT id, username, bio, avatar, role, created_at FROM users WHERE id = ?')
    .get(req.params.id);

  if (!profileUser) {
    return res.status(404).render('error', { title: 'Не найдено', message: 'Пользователь не найден', code: 404 });
  }

  const publicNotes = db.prepare('SELECT id, title, content, created_at FROM notes WHERE user_id = ? AND is_private = 0')
    .all(profileUser.id);

  // VULN-002: Stored XSS — bio выводится без экранирования в шаблоне
  res.render('profile', {
    title: `Профиль: ${profileUser.username}`,
    profileUser,
    publicNotes,
    currentUser: req.user
  });
});

router.post('/profile/update', requireAuth, (req, res) => {
  const { bio } = req.body;
  // VULN-002: Сохраняем bio без санитизации
  db.prepare('UPDATE users SET bio = ? WHERE id = ?').run(bio || '', req.user.id);
  res.redirect('/dashboard?updated=profile');
});

module.exports = router;
