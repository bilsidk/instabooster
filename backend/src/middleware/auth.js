const jwt = require('jsonwebtoken');

function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer '))
    return res.status(401).json({ error: 'Authorization header required' });

  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET, {
      // Pin the algorithm. Without it a token signed with a different alg — or
      // "alg":"none" — can be accepted (alg-confusion). The library's defaults are
      // sane, but auth must never rest on a default. Matches TikBooster.
      algorithms: ['HS256'],
    });
    req.userId = payload.userId;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

module.exports = { authenticate };
