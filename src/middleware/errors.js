const isApi = (req) => req.originalUrl.startsWith('/api/');

// Bad requests can fail before the locals middleware runs, so fill in what the
// layout needs.
const pageDefaults = { user: null, cartCount: 0, navCategories: [], path: '', q: '', notice: null };

function notFound(req, res) {
  res.status(404);
  if (isApi(req)) return res.json({ error: 'Not found.' });
  return res.render('info/not-found', { title: 'Page not found' });
}

// Express knows this is the error handler because it takes four arguments.
// eslint-disable-next-line no-unused-vars
function serverError(err, req, res, next) {
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(err);
  if (res.headersSent) return next(err);
  res.status(status);
  const message = status === 500 ? 'Something broke on our end.' : 'That request could not be read.';
  if (isApi(req)) return res.json({ error: message });
  return res.render('info/error', { ...pageDefaults, ...res.locals, title: 'Something went wrong', message });
}

module.exports = { notFound, serverError };
