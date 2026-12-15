const path = require('node:path');
const express = require('express');
const session = require('express-session');
const config = require('./config');
const { SqliteStore, WEEK } = require('./lib/session-store');
const { loadUser } = require('./middleware/auth');
const locals = require('./middleware/locals');
const { notFound, serverError } = require('./middleware/errors');

const publicDir = path.join(__dirname, '..', 'public');
const app = express();

app.set('view engine', 'pug');
app.set('views', path.join(publicDir, 'views'));
app.disable('x-powered-by');
if (config.production) app.set('trust proxy', 1); // Railway terminates HTTPS in front of us

// Only these folders are downloadable. The Pug source in public/views is not.
for (const dir of ['css', 'js', 'images', 'fonts']) {
  app.use(`/${dir}`, express.static(path.join(publicDir, dir), { maxAge: config.production ? '1h' : 0 }));
}

app.use(express.urlencoded({ extended: false, limit: '20kb' }));
app.use(express.json({ limit: '20kb' }));
app.use(session({
  name: 'roadwater.sid',
  secret: config.sessionSecret,
  store: new SqliteStore(),
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: config.production, maxAge: WEEK },
}));
app.use(loadUser);

app.use('/api', require('./routes/api'));

app.use(locals);
app.use(require('./routes/info'));
app.use(require('./routes/products'));
app.use(require('./routes/auth'));
app.use(require('./routes/cart'));
app.use(require('./routes/checkout'));
app.use(require('./routes/profile'));

app.use(notFound);
app.use(serverError);

module.exports = app;
