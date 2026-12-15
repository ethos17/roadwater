const router = require('express').Router();
const users = require('../models/users');
const orders = require('../models/orders');
const address = require('../lib/address');
const { requireLogin } = require('../middleware/auth');

const show = (req, res, values, errors = {}) => res.render('account/profile', {
  title: 'Profile', values, errors, orders: orders.listFor(req.user.id),
});

router.get('/profile', requireLogin, (req, res) => show(req, res, req.user));

router.post('/profile', requireLogin, (req, res) => {
  const values = address.read(req.body);
  const errors = address.validate(values);
  if (Object.keys(errors).length) {
    res.status(422);
    return show(req, res, values, errors);
  }
  users.updateAddress(req.user.id, values);
  req.session.notice = 'Address saved.';
  return res.redirect('/profile');
});

module.exports = router;
