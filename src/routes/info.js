const router = require('express').Router();
const products = require('../models/products');

const HERO = ['pothole-8', 'hydroplane-61', 'storm-drain'];
const STARTER_SETUP = ['drizzle', 'pothole-8', 'merge-4', 'curbside'];

router.get('/', (req, res) => res.render('home', {
  title: null,
  hero: HERO.map(products.findBySlug),
  featured: products.featured(),
  starter: STARTER_SETUP.map(products.findBySlug),
}));
router.get('/about', (req, res) => res.render('info/about', { title: 'About' }));
router.get('/faq', (req, res) => res.render('info/faq', { title: 'FAQ' }));
router.get('/health', (req, res) => res.json({ ok: true }));

module.exports = router;
