const users = require('../models/users');

// Puts the logged-in user on req.user for everything downstream.
function loadUser(req, res, next) {
  if (req.session.userId) {
    req.user = users.findById(req.session.userId);
    if (!req.user) delete req.session.userId;
  }
  next();
}

function requireLogin(req, res, next) {
  if (req.user) return next();
  const back = req.method === 'GET' ? req.originalUrl : '/cart';
  return res.redirect(`/login?next=${encodeURIComponent(back)}`);
}

function requireLoginApi(req, res, next) {
  if (req.user) return next();
  return res.status(401).json({ error: 'Log in first.' });
}

// Swap in a fresh session id at login so an old one can't be reused.
function startSession(req, user) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.userId = user.id;
      req.user = user;
      return resolve();
    });
  });
}

module.exports = { loadUser, requireLogin, requireLoginApi, startSession };
