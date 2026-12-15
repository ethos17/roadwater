const router = require('express').Router();
const products = require('../../models/products');
const users = require('../../models/users');
const cart = require('../../models/cart');
const orders = require('../../models/orders');
const { requireLoginApi, startSession } = require('../../middleware/auth');
const { text, integer } = require('../../lib/input');

const credentials = (body = {}) => ({
  username: text(body.username, 200),
  password: typeof body.password === 'string' ? body.password : '',
});

// Accounts
router.post('/register', async (req, res) => {
  const { user, errors } = await users.register(credentials(req.body));
  if (errors) return res.status(422).json({ errors });
  await startSession(req, user);
  return res.status(201).json({ user });
});

router.post('/login', async (req, res) => {
  const user = await users.authenticate(credentials(req.body));
  if (!user) return res.status(401).json({ error: 'That username and password don\'t match.' });
  await startSession(req, user);
  return res.json({ user });
});

router.post('/logout', (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('roadwater.sid');
    return res.status(204).end();
  });
});

router.get('/me', requireLoginApi, (req, res) => res.json({ user: req.user }));

// Catalog
router.get('/categories', (req, res) => res.json({ categories: products.categories() }));

router.get('/products', (req, res) => {
  const { category, q, sort } = req.query;
  res.json({ products: products.list({ category: text(category), q: text(q, 80), sort: text(sort) }) });
});

router.get('/products/:slug', (req, res, next) => {
  const product = products.findBySlug(req.params.slug);
  return product ? res.json({ product }) : next();
});

// Cart
router.use('/cart', requireLoginApi);

router.get('/cart', (req, res) => res.json(cart.get(req.user.id)));

router.post('/cart/items', (req, res) => {
  const quantity = integer(req.body?.quantity, 1);
  if (quantity < 1 || quantity > cart.MAX_QUANTITY) {
    return res.status(422).json({ error: `Quantity must be 1 to ${cart.MAX_QUANTITY}.` });
  }
  const added = cart.add(req.user.id, integer(req.body?.product_id), quantity);
  if (!added) return res.status(409).json({ error: 'That item is sold out.' });
  return res.status(201).json({ ...cart.get(req.user.id), capped: added.capped });
});

router.patch('/cart/items/:id', (req, res, next) => {
  const quantity = integer(req.body?.quantity);
  if (quantity === null || quantity < 1 || quantity > cart.MAX_QUANTITY) {
    return res.status(422).json({ error: `Quantity must be 1 to ${cart.MAX_QUANTITY}.` });
  }
  return cart.setQuantity(req.user.id, integer(req.params.id), quantity)
    ? res.json(cart.get(req.user.id))
    : next();
});

router.delete('/cart/items/:id', (req, res, next) => (
  cart.remove(req.user.id, integer(req.params.id)) ? res.json(cart.get(req.user.id)) : next()
));

// Orders (placed through the checkout page)
router.get('/orders', requireLoginApi, (req, res) => res.json({ orders: orders.listFor(req.user.id) }));

module.exports = router;
