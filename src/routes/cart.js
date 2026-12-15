const router = require('express').Router();
const cart = require('../models/cart');
const { requireLogin } = require('../middleware/auth');
const { integer } = require('../lib/input');

router.get('/cart', requireLogin, (req, res) => {
  res.render('cart/cart', { title: 'Cart', cart: cart.get(req.user.id), maxQuantity: cart.MAX_QUANTITY });
});

router.post('/cart/items', (req, res) => {
  const productId = integer(req.body?.product_id);
  const quantity = Math.max(1, Math.min(integer(req.body?.quantity, 1), cart.MAX_QUANTITY));
  if (!req.user) {
    req.session.pending = { productId, quantity };
    return res.redirect('/login?next=/cart');
  }
  const added = cart.add(req.user.id, productId, quantity);
  if (!added) req.session.notice = 'That item is sold out.';
  else if (added.capped) req.session.notice = `${added.product.name}: ${added.quantity} is the most you can order.`;
  else req.session.notice = `Added ${added.product.name} to your cart.`;
  return res.redirect('/cart');
});

// HTML forms can only send GET and POST, so these two stand in for the
// PATCH and DELETE routes in the JSON API.
router.post('/cart/items/:id/quantity', requireLogin, (req, res) => {
  const quantity = integer(req.body?.quantity);
  if (quantity === 0) cart.remove(req.user.id, integer(req.params.id));
  else if (quantity) cart.setQuantity(req.user.id, integer(req.params.id), quantity);
  res.redirect('/cart');
});

router.post('/cart/items/:id/remove', requireLogin, (req, res) => {
  cart.remove(req.user.id, integer(req.params.id));
  res.redirect('/cart');
});

module.exports = router;
