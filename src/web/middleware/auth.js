function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated()) return next();
  req.session.returnTo = req.originalUrl;
  res.redirect('/auth/discord');
}

function ensureUnauthenticated(req, res, next) {
  if (!req.isAuthenticated()) return next();
  res.redirect('/dashboard');
}

module.exports = { ensureAuthenticated, ensureUnauthenticated };
