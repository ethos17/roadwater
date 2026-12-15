const cart = require('../models/cart');
const products = require('../models/products');
const format = require('../lib/format');

// Values every Pug page needs: navbar state, formatting helpers, one-time notices.
module.exports = function locals(req, res, next) {
  Object.assign(res.locals, {
    ...format,
    user: req.user || null,
    cartCount: req.user ? cart.count(req.user.id) : 0,
    navCategories: products.categories(),
    path: req.path,
    q: '',
    notice: req.session.notice || null,
  });
  delete req.session.notice;
  next();
};
