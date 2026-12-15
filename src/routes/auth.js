const router = require('express').Router();
const users = require('../models/users');
const cart = require('../models/cart');
const { startSession } = require('../middleware/auth');
const { text, localPath } = require('../lib/input');

const credentials = (body = {}) => ({
  username: text(body.username, 200),
  password: typeof body.password === 'string' ? body.password : '',
});

// If someone pressed "Add to cart" while logged out, finish that now.
async function logIn(req, user) {
  const { pending } = req.session;
  await startSession(req, user);
  const added = pending && cart.add(user.id, pending.productId, pending.quantity);
  if (added) req.session.notice = `Added ${added.product.name} to your cart.`;
}

router.get('/login', (req, res) => {
  if (req.user) return res.redirect('/profile');
  return res.render('account/login', { title: 'Log in', next: localPath(req.query.next), values: {} });
});

router.post('/login', async (req, res) => {
  const form = credentials(req.body);
  const next = localPath(req.body?.next);
  const user = await users.authenticate(form);
  if (!user) {
    return res.status(401).render('account/login', {
      title: 'Log in', next, values: form, error: 'That username and password don\'t match.',
    });
  }
  await logIn(req, user);
  return res.redirect(next);
});

router.get('/register', (req, res) => {
  if (req.user) return res.redirect('/profile');
  return res.render('account/register', {
    title: 'Create account', next: localPath(req.query.next), values: {}, errors: {},
  });
});

router.post('/register', async (req, res) => {
  const form = credentials(req.body);
  const next = localPath(req.body?.next);
  const { user, errors } = await users.register(form);
  if (errors) {
    return res.status(422).render('account/register', { title: 'Create account', next, values: form, errors });
  }
  await logIn(req, user);
  return res.redirect(next);
});

router.post('/logout', (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('roadwater.sid');
    return res.redirect('/');
  });
});

module.exports = router;
