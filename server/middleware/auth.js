const jwt = require('jsonwebtoken');

// Authentication middleware (devlab slides 14-15).
// Runs before every protected route. If the token is missing or invalid,
// it stops the request with 401 Unauthorized; otherwise it passes the
// decoded user on to the route handler as req.userId / req.user.
function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Please sign in to continue.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    req.user = { id: decoded.userId };
    next();
  } catch (err) {
    const message = err.name === 'TokenExpiredError'
      ? 'Your session has expired. Please sign in again.'
      : 'Invalid session. Please sign in again.';
    return res.status(401).json({ error: message });
  }
}

module.exports = auth;
