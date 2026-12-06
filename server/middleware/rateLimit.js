// Simple in-memory rate limiter (devlab slide 17).
// Limits how many requests one IP address can make in a time window,
// to slow down brute-force password guessing. Over the limit -> 429.
function rateLimit({ windowMs = 15 * 60 * 1000, max = 20 } = {}) {
  const hits = new Map(); // ip -> { count, resetAt }

  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip;
    let entry = hits.get(key);

    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }

    entry.count += 1;

    if (entry.count > max) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      res.set('Retry-After', String(retryAfter));
      return res.status(429).json({
        error: `Too many attempts. Please try again in ${Math.ceil(retryAfter / 60)} minute(s).`,
      });
    }

    // Clean up old entries now and then so the map does not grow forever.
    if (hits.size > 10000) {
      for (const [ip, e] of hits) if (e.resetAt <= now) hits.delete(ip);
    }

    next();
  };
}

module.exports = rateLimit;
