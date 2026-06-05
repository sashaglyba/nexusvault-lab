const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const helmet = require('helmet');
const secrets = require('./config/secrets');
const { optionalAuth } = require('./middleware/auth');

const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const apiRoutes = require('./routes/api');
const shopRoutes = require('./routes/shop');
const fileRoutes = require('./routes/files');
const gameRoutes = require('./routes/games');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      scriptSrc: ["'self'", "'unsafe-inline'"]
    }
  }
}));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

app.use(session({
  secret: secrets.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'strict',
    maxAge: 60 * 60 * 1000
  }
}));

app.use(optionalAuth);

app.get('/', (req, res) => {
  res.render('index', {
    title: 'NexusVault — Кибер-лаборатория',
    user: req.user || null
  });
});

app.get('/lab', (req, res) => {
  res.render('lab', {
    title: 'Лаборатория уязвимостей',
    user: req.user || null
  });
});

app.use('/', authRoutes);
app.use('/', dashboardRoutes);
app.use('/api', apiRoutes);
app.use('/', shopRoutes);
app.use('/', fileRoutes);
app.use('/', gameRoutes);

app.use((req, res) => {
  res.status(404).render('error', {
    title: '404',
    message: 'Страница не найдена',
    code: 404
  });
});

app.listen(PORT, () => {
  console.log('');
  console.log('  ╔══════════════════════════════════════════╗');
  console.log('  ║     🔒 NexusVault Cyber Lab (FIXED)       ║');
  console.log('  ╠══════════════════════════════════════════╣');
  console.log(`  ║  URL: http://localhost:${PORT}               ║`);
  console.log(`  ║  Games: http://localhost:${PORT}/games         ║`);
  console.log('  ║  Ветка: fixed                             ║');
  console.log('  ╚══════════════════════════════════════════╝');
  console.log('');
});
