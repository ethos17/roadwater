// Runs the real app against an in-memory database. Run: npm test
process.env.DATABASE_PATH = ':memory:';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');
const db = require('../src/db');
const { products } = require('../src/db/catalog');

let server;
let base;
before(() => new Promise((resolve) => {
  server = app.listen(0, () => {
    base = `http://127.0.0.1:${server.address().port}`;
    resolve();
  });
}));
after(() => server.close());

// A tiny browser: keeps its cookie, posts forms, doesn't follow redirects.
function browser() {
  let cookie = '';
  const send = async (path, options = {}) => {
    const res = await fetch(base + path, { redirect: 'manual', ...options, headers: { ...options.headers, cookie } });
    for (const c of res.headers.getSetCookie()) cookie = c.split(';')[0];
    return res;
  };
  return {
    get: (path) => send(path),
    post: (path, fields = {}) => send(path, { method: 'POST', body: new URLSearchParams(fields) }),
    json: (method, path, body) => send(path, {
      method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body),
    }),
  };
}

const idOf = (slug) => db.prepare('SELECT id FROM products WHERE slug = ?').get(slug).id;
const stockOf = (slug) => db.prepare('SELECT stock FROM products WHERE slug = ?').get(slug).stock;
const cartRows = (username) => db.prepare('SELECT product, quantity FROM cart_view WHERE username = ?').all(username);
const shipTo = { full_name: 'Test Person', address: '1 Road St', city: 'Oakland', state: 'ca', zip: '94601' };
const card = { card_number: '4242 4242 4242 4242', card_expiry: '12/40', card_cvc: '123' };

test('the catalog has at least 20 products and every page renders', async () => {
  assert.ok(products.length >= 20);
  const b = browser();
  const pages = ['/', '/shop', '/about', '/faq', '/login', '/register',
    ...products.map((p) => `/products/${p.slug}`),
    ...products.map((p) => `/images/products/${p.slug}.svg`)];
  for (const page of pages) assert.equal((await b.get(page)).status, 200, page);
});

test('the demo video script: Nina\'s cart matches the database and survives logout', async () => {
  const b = browser();
  const nina = { username: 'Nina', password: 'Password' };
  assert.equal((await b.post('/register', nina)).status, 302);

  for (const slug of ['drizzle', 'pothole-8', 'gutter', 'storm-drain']) {
    await b.post('/cart/items', { product_id: idOf(slug), quantity: 1 });
  }
  assert.deepEqual(cartRows('Nina').map((r) => r.product), ['Drizzle', 'Pothole-8', 'Gutter', 'Storm Drain']);

  const { items } = await (await b.get('/api/cart')).json();
  await b.post(`/cart/items/${items[0].id}/remove`);
  await b.post(`/cart/items/${items[2].id}/remove`);
  assert.deepEqual(cartRows('Nina').map((r) => r.product), ['Pothole-8', 'Storm Drain']);

  await b.post('/logout');
  assert.match((await b.get('/cart')).headers.get('location'), /^\/login/);

  assert.equal((await b.post('/login', nina)).status, 302);
  const page = await (await b.get('/cart')).text();
  assert.match(page, /Pothole-8/);
  assert.match(page, /Storm Drain/);
  assert.doesNotMatch(page, /Drizzle/);
});

test('passwords are hashed and bad logins are rejected', async () => {
  const b = browser();
  await b.post('/register', { username: 'hashed', password: 'Password' });
  const { password_hash } = db.prepare('SELECT password_hash FROM users WHERE username = ?').get('hashed');
  assert.match(password_hash, /^\$2[aby]\$10\$/);
  assert.equal((await browser().post('/login', { username: 'hashed', password: 'wrong-one' })).status, 401);
  assert.equal((await browser().post('/login', { username: 'nobody', password: 'Password' })).status, 401);
  assert.equal((await browser().post('/register', { username: 'HASHED', password: 'Password' })).status, 422);
  assert.equal((await browser().post('/register', { username: 'shorty', password: 'short' })).status, 422);
});

test('an item added while logged out lands in the cart after login', async () => {
  const b = browser();
  const res = await b.post('/cart/items', { product_id: idOf('wiper'), quantity: 2 });
  assert.equal(res.headers.get('location'), '/login?next=/cart');
  await b.post('/register', { username: 'pending', password: 'Password', next: '/cart' });
  assert.deepEqual(cartRows('pending'), [{ product: 'Wiper', quantity: 2 }]);
});

test('users cannot read or change each other\'s carts and orders', async () => {
  const [a, b] = [browser(), browser()];
  await a.json('POST', '/api/register', { username: 'owner', password: 'Password' });
  await b.json('POST', '/api/register', { username: 'intruder', password: 'Password' });
  const { items } = await (await a.json('POST', '/api/cart/items', { product_id: idOf('merge-4') })).json();
  assert.equal((await b.json('DELETE', `/api/cart/items/${items[0].id}`)).status, 404);
  assert.equal((await b.json('PATCH', `/api/cart/items/${items[0].id}`, { quantity: 5 })).status, 404);
  assert.deepEqual(cartRows('owner'), [{ product: 'Merge 4', quantity: 1 }]);

  const order = (await a.post('/checkout', { ...shipTo, ...card })).headers.get('location');
  assert.equal((await a.get(order)).status, 200);
  assert.equal((await b.get(order)).status, 404);
  assert.equal((await browser().json('GET', '/api/cart')).status, 401);
});

test('checkout takes only test cards, then moves stock and empties the cart', async () => {
  const b = browser();
  await b.post('/register', { username: 'buyer', password: 'Password' });
  await b.post('/cart/items', { product_id: idOf('tollbooth'), quantity: 3 });
  const before = stockOf('tollbooth');

  for (const bad of [{ card_number: '4000 0000 0000 0002' }, { card_number: '5555555555554444' }, { card_expiry: '01/20' }, { zip: 'x' }]) {
    assert.equal((await b.post('/checkout', { ...shipTo, ...card, ...bad })).status, 422);
  }
  assert.equal(stockOf('tollbooth'), before);

  const placed = await b.post('/checkout', { ...shipTo, ...card });
  assert.match(placed.headers.get('location'), /^\/orders\/\d+$/);
  assert.equal(stockOf('tollbooth'), before - 3);
  assert.deepEqual(cartRows('buyer'), []);
  const order = db.prepare('SELECT * FROM orders ORDER BY id DESC').get();
  assert.equal(order.total_cents, 8900 * 3);
  assert.equal(order.card_last4, '4242');
});

test('quantities are capped and odd input does not crash the server', async () => {
  const b = browser();
  await b.post('/register', { username: 'edge', password: 'Password' });
  await b.post('/cart/items', { product_id: idOf('cloverleaf-12'), quantity: 9 });
  assert.equal(cartRows('edge')[0].quantity, stockOf('cloverleaf-12'));
  for (const body of [{}, { product_id: 'abc' }, { product_id: 99999 }, { product_id: idOf('gutter'), quantity: -4 }]) {
    assert.ok((await b.post('/cart/items', body)).status < 500);
  }
  for (const path of ['/shop?q=%25', '/shop?q[]=a', '/shop?sort=constructor', '/orders/abc', '/cart?x=%27%3B--']) {
    assert.ok((await b.get(path)).status < 500, path);
  }
  assert.equal((await b.json('PATCH', '/api/cart/items/1', { quantity: 99 })).status, 422);
  assert.equal((await b.get('/views/home.pug')).status, 404);
});

test('search, filter, and login redirects', async () => {
  const b = browser();
  const names = async (qs) => (await (await b.get(`/api/products?${qs}`)).json()).products.map((p) => p.name);
  assert.deepEqual(await names('q=fuzz'), ['Gutter']);
  assert.ok((await names('q=bass+synth')).includes('Low Shoulder'));
  assert.equal((await names('category=pedals')).length, 7);
  assert.equal((await names('sort=price-low'))[0], 'Jumper Cables');

  await b.post('/register', { username: 'redirect', password: 'Password' });
  await b.post('/logout');
  for (const next of ['//evil.example', '/\\evil.example', 'https://evil.example']) {
    const c = browser();
    const res = await c.post('/login', { username: 'redirect', password: 'Password', next });
    assert.equal(res.headers.get('location'), '/profile');
  }
});
