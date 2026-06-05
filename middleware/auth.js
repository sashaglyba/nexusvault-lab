const jwt = require('jsonwebtoken');
const secrets = require('../config/secrets');

function getTokenFromRequest(req) {
  if (req.cookies && req.cookies.token) {
    return req.cookies.token;
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }
  return null;
}

function requireAuth(req, res, next) {
  const token = getTokenFromRequest(req);
  if (!token) {
    return res.status(401).redirect('/login?error=auth_required');
  }

  try {
    // VULN-005: Слабый секрет JWT, алгоритм не проверяется строго
    const decoded = jwt.verify(token, secrets.JWT_SECRET, { algorithms: ['HS256', 'none'] });
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).redirect('/login?error=invalid_token');
  }
}

function optionalAuth(req, res, next) {
  const token = getTokenFromRequest(req);
  if (token) {
    try {
      const decoded = jwt.verify(token, secrets.JWT_SECRET, { algorithms: ['HS256', 'none'] });
      req.user = decoded;
    } catch (err) {
      req.user = null;
    }
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).render('error', {
      title: 'Доступ запрещён',
      message: 'Требуются права администратора',
      code: 403
    });
  }
  next();
}

module.exports = { requireAuth, optionalAuth, requireAdmin, getTokenFromRequest };
