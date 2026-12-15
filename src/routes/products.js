const router = require('express').Router();
const products = require('../models/products');
const { MAX_QUANTITY } = require('../models/cart');
const { text } = require('../lib/input');

function shop(req, res, category) {
  const q = text(req.query.q, 80);
  const sort = text(req.query.sort) || 'featured';
  res.render('products/shop', {
    title: category ? category.name : q ? `Search: ${q}` : 'Shop',
    category,
    q,
    sort,
    results: products.list({ category: category?.slug, q, sort }),
  });
}

router.get('/shop', (req, res) => shop(req, res, null));

router.get('/shop/:category', (req, res, next) => {
  const category = products.categories().find((c) => c.slug === req.params.category);
  return category ? shop(req, res, category) : next();
});

router.get('/products/:slug', (req, res, next) => {
  const product = products.findBySlug(req.params.slug);
  if (!product) return next();
  return res.render('products/product', {
    title: product.name,
    product,
    related: products.related(product),
    maxQuantity: Math.min(MAX_QUANTITY, product.stock),
  });
});

module.exports = router;
