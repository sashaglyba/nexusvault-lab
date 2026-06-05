const express = require('express');
const { getAllGames, getGame } = require('../games/game-engine');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

const progress = new Map();

router.get('/games', optionalAuth, (req, res) => {
  const userId = req.user ? req.user.id : 'guest';
  const completed = progress.get(userId) || [];

  res.render('games/index', {
    title: 'Мини-игры: Исправь уязвимости',
    user: req.user || null,
    games: getAllGames(),
    completed
  });
});

router.get('/games/:id', optionalAuth, (req, res) => {
  const game = getGame(req.params.id);
  if (!game) {
    return res.status(404).render('error', { title: '404', message: 'Игра не найдена', code: 404 });
  }

  res.render('games/play', {
    title: game.title,
    user: req.user || null,
    game
  });
});

router.post('/games/:id/check', express.json(), optionalAuth, (req, res) => {
  const game = getGame(req.params.id);
  if (!game) {
    return res.status(404).json({ error: 'Игра не найдена' });
  }

  const selectedIndex = parseInt(req.body.answer, 10);
  const isCorrect = game.options[selectedIndex] && game.options[selectedIndex].correct;

  if (isCorrect) {
    const userId = req.user ? req.user.id : 'guest';
    const completed = progress.get(userId) || [];
    if (!completed.includes(game.id)) {
      completed.push(game.id);
      progress.set(userId, completed);
    }
  }

  res.json({
    correct: isCorrect,
    explanation: isCorrect ? game.fix : 'Неверно! Попробуй ещё раз.'
  });
});

module.exports = router;
