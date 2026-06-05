const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const secrets = require('./config/secrets');
const { optionalAuth } = require('./middleware/auth');

const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const apiRoutes = require('./routes/api');
const shopRoutes = require('./routes/shop');
const fileRoutes = require('./routes/files');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

app.use(session({
  secret: secrets.SESSION_SECRET,
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false, httpOnly: false }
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
  console.log('  ║     🔓 NexusVault Cyber Lab (VULNERABLE)  ║');
  console.log('  ╠══════════════════════════════════════════╣');
  console.log(`  ║  URL: http://localhost:${PORT}               ║`);
  console.log('  ║  Ветка: vulnerable                        ║');
  console.log('  ╚══════════════════════════════════════════╝');
  console.log('');
});
