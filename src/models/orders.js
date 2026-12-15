const db = require('../db');
const cart = require('./cart');

// Turns the cart into an order. Everything happens in one transaction, so a
// failure part way through leaves the cart and stock exactly as they were.
const place = db.transaction((userId, { full_name, address, city, state, zip, card_last4 }) => {
  const { items, subtotal_cents, shipping_cents, total_cents } = cart.get(userId);
  if (!items.length) return { error: 'Your cart is empty.' };

  const short = items.find((i) => i.quantity > i.stock);
  if (short) {
    return {
      error: short.stock
        ? `Only ${short.stock} of ${short.name} left. Lower the quantity in your cart.`
        : `${short.name} just sold out. Remove it from your cart to continue.`,
    };
  }

  const { lastInsertRowid: orderId } = db.prepare(`
    INSERT INTO orders (user_id, full_name, address, city, state, zip, card_last4,
                        subtotal_cents, shipping_cents, total_cents)
    VALUES (@user_id, @full_name, @address, @city, @state, @zip, @card_last4,
            @subtotal_cents, @shipping_cents, @total_cents)
  `).run({
    user_id: userId, full_name, address, city, state, zip, card_last4,
    subtotal_cents, shipping_cents, total_cents,
  });

  const addItem = db.prepare(
    'INSERT INTO order_items (order_id, product_id, name, price_cents, quantity) VALUES (?, ?, ?, ?, ?)',
  );
  const takeStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');
  for (const i of items) {
    addItem.run(orderId, i.product_id, i.name, i.price_cents, i.quantity);
    takeStock.run(i.quantity, i.product_id);
  }
  db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(userId);
  return { orderId };
});

const itemsFor = db.prepare(`
  SELECT oi.name, oi.price_cents, oi.quantity, p.slug, c.slug AS category_slug
  FROM order_items oi
  JOIN products p ON p.id = oi.product_id
  JOIN categories c ON c.id = p.category_id
  WHERE oi.order_id = ? ORDER BY oi.id
`);

function find(userId, orderId) {
  const order = db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(orderId, userId);
  return order && { ...order, items: itemsFor.all(order.id) };
}

const listFor = (userId) => db
  .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC')
  .all(userId)
  .map((o) => ({ ...o, items: itemsFor.all(o.id) }));

module.exports = { place, find, listFor };
