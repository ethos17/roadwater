const router = require('express').Router();
const cart = require('../models/cart');
const orders = require('../models/orders');
const users = require('../models/users');
const address = require('../lib/address');
const { charge } = require('../lib/payment');
const { requireLogin } = require('../middleware/auth');
const { text, integer } = require('../lib/input');

router.use(['/checkout', '/orders'], requireLogin);

function showForm(req, res, { status = 200, values = req.user, errors = {}, error = null } = {}) {
  res.status(status).render('cart/checkout', {
    title: 'Checkout', cart: cart.get(req.user.id), values, errors, error,
  });
}

router.get('/checkout', (req, res) => {
  if (!cart.count(req.user.id)) return res.redirect('/cart');
  return showForm(req, res);
});

router.post('/checkout', (req, res) => {
  if (!cart.count(req.user.id)) return res.redirect('/cart');
  const shipTo = address.read(req.body);
  const payment = charge({
    number: text(req.body?.card_number, 30),
    expiry: text(req.body?.card_expiry, 10),
    cvc: text(req.body?.card_cvc, 4),
  });
  const errors = { ...address.validate(shipTo), ...payment.errors };
  if (Object.keys(errors).length) return showForm(req, res, { status: 422, values: shipTo, errors });

  const { orderId, error } = orders.place(req.user.id, { ...shipTo, card_last4: payment.last4 });
  if (error) return showForm(req, res, { status: 409, values: shipTo, error });

  users.updateAddress(req.user.id, shipTo);
  return res.redirect(`/orders/${orderId}`);
});

router.get('/orders/:id', (req, res, next) => {
  const order = orders.find(req.user.id, integer(req.params.id));
  return order ? res.render('cart/order', { title: `Order ${order.id}`, order }) : next();
});

module.exports = router;
