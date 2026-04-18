const express       = require('express');
const session       = require('express-session');
const passport      = require('./config/passport');
const SQLiteStore   = require('connect-sqlite3')(session);
const path          = require('path');
const fs            = require('fs');
const logger        = require('../utils/logger');

const authRouter      = require('./routes/auth');
const dashboardRouter = require('./routes/dashboard');

const app = express();

const dataDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

// ── View engine ───────────────────────────────────────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ── Static files ──────────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, '../../public')));

// ── Body parsers ──────────────────────────────────────────────────────────────
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ── Sessions ──────────────────────────────────────────────────────────────────
app.use(session({
  store: new SQLiteStore({ db: 'sessions.sqlite', dir: dataDir }),
  secret:            process.env.SESSION_SECRET,
  resave:            false,
  saveUninitialized: false,
  cookie: {
    maxAge: 7 * 24 * 60 * 60 * 1000,
    secure: process.env.NODE_ENV === 'production',
  },
}));

// ── Passport ──────────────────────────────────────────────────────────────────
app.use(passport.initialize());
app.use(passport.session());

// ── Locals available in every view ────────────────────────────────────────────
app.use((req, res, next) => {
  res.locals.user     = req.user || null;
  res.locals.clientId = process.env.CLIENT_ID;
  next();
});

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/auth',      authRouter);
app.use('/dashboard', dashboardRouter);

app.get('/', (req, res) => res.render('index', { title: 'Home' }));

// ── Error handlers ────────────────────────────────────────────────────────────
app.use((req, res) => res.status(404).render('error', { title: 'Not Found', code: 404, message: 'Page not found.' }));

app.use((err, req, res, _next) => {
  logger.error('Unhandled Express error', err);
  res.status(500).render('error', { title: 'Server Error', code: 500, message: 'An internal server error occurred.' });
});

async function startWeb() {
  const PORT = process.env.PORT || 3000;
  return new Promise(resolve => {
    app.listen(PORT, () => {
      logger.info(`Web dashboard running at http://localhost:${PORT}`);
      resolve();
    });
  });
}

module.exports = { startWeb, app };
