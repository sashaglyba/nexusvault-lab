const express = require('express');
const db = require('../db/database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/shop', requireAuth, (req, res) => {
  const items = db.prepare('SELECT * FROM shop_items WHERE stock > 0').all();
  const user = db.prepare('SELECT credits FROM users WHERE id = ?').get(req.user.id);
  const purchases = db.prepare(`
    SELECT p.*, s.name as item_name
    FROM purchases p JOIN shop_items s ON p.item_id = s.id
    WHERE p.user_id = ? ORDER BY p.purchased_at DESC LIMIT 5
  `).all(req.user.id);

  res.render('shop', {
    title: 'Магазин артефактов',
    user: req.user,
    items,
    credits: user.credits,
    purchases
  });
});

router.post('/shop/buy', requireAuth, (req, res) => {
  const itemId = parseInt(req.body.item_id, 10);
  const item = db.prepare('SELECT * FROM shop_items WHERE id = ?').get(itemId);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);

  if (!item || item.stock <= 0) {
    return res.status(400).json({ error: 'Товар недоступен' });
  }

  if (user.credits < item.price) {
    return res.status(400).json({ error: 'Недостаточно кредитов' });
  }

  const buy = db.transaction(() => {
    db.prepare('UPDATE users SET credits = credits - ? WHERE id = ?').run(item.price, user.id);
    db.prepare('UPDATE shop_items SET stock = stock - 1 WHERE id = ?').run(item.id);
    db.prepare('INSERT INTO purchases (user_id, item_id, price_paid) VALUES (?, ?, ?)')
      .run(user.id, item.id, item.price);
  });

  buy();

  res.json({ success: true, message: `Куплено: ${item.name}` });
});

module.exports = router;
