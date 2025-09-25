function injectUser(req, res, next) {
  res.locals.user = req.session?.user || null;
  next();
}

function isLoggedIn(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.redirect('/login?msg=' + encodeURIComponent('harap login'));
  }
  next();
}

function isAdmin(req, res, next) {
  if (!req.session?.user || req.session.user.role !== 'admin') {
    return res.redirect('/?msg=' + encodeURIComponent('Not Access'));
  }
  next();
}

module.exports = { injectUser, isLoggedIn, isAdmin };
