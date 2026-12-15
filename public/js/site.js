// Everything on the site works without this file. It just saves a page load
// when adding to the cart or changing a dropdown.

const notice = document.querySelector('.notice');

function showNotice(message) {
  notice.textContent = message;
  notice.hidden = false;
}

function showCartCount(count) {
  const badge = document.querySelector('[data-cart-count]');
  badge.textContent = count;
  badge.hidden = count === 0;
}

document.querySelectorAll('[data-autosubmit]').forEach((form) => {
  form.addEventListener('change', () => form.requestSubmit());
});

document.querySelectorAll('[data-add-to-cart]').forEach((form) => {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('button');
    const name = document.querySelector('h1').textContent;
    button.disabled = true;
    try {
      const response = await fetch('/api/cart/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (response.status === 401) {
        form.submit(); // The normal route remembers the item through login.
        return;
      }
      const data = await response.json();
      if (!response.ok) {
        showNotice(data.error);
        return;
      }
      showCartCount(data.count);
      showNotice(data.capped ? `You have the most ${name} you can order.` : `Added ${name} to your cart.`);
    } catch {
      showNotice('Could not reach the store. Check your connection and try again.');
    } finally {
      button.disabled = false;
    }
  });
});
