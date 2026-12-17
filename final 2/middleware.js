const crypto = require('crypto');

function securityHeaders(_req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
}

function requestLogger(req, res, next) {
  const requestId = req.headers['x-request-id'] || crypto.randomBytes(6).toString('hex');
  res.setHeader('X-Request-ID', requestId);
  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const latencyMs = Number(process.hrtime.bigint() - start) / 1e6;
    if (process.env.NODE_ENV !== 'test') {
      console.log(
        JSON.stringify({
          request_id: requestId,
          method: req.method,
          path: req.originalUrl || req.url,
          status_code: res.statusCode,
          latency_ms: Number(latencyMs.toFixed(2)),
        }),
      );
    }
  });
  next();
}

function createRateLimiter({ maxRequests = 60, windowMs = 60_000 } = {}) {
  const buckets = new Map();
  return function rateLimit(req, res, next) {
    const ip = (req.headers['x-forwarded-for'] || req.ip || 'local').toString().split(',')[0].trim();
    const now = Date.now();
    const cutoff = now - windowMs;
    const hits = (buckets.get(ip) || []).filter((t) => t > cutoff);
    if (hits.length >= maxRequests) {
      const retryAfter = Math.max(1, Math.ceil((windowMs - (now - hits[0])) / 1000));
      res.setHeader('Retry-After', String(retryAfter));
      return res.status(429).json({ error: 'Too many requests. Please retry shortly.' });
    }
    hits.push(now);
    buckets.set(ip, hits);
    next();
  };
}

function requireApiToken(req, res, next) {
  const configuredToken = process.env.CMS_API_TOKEN;
  if (!configuredToken) {
    return next();
  }
  const auth = req.headers.authorization || '';
  if (auth !== `Bearer ${configuredToken}`) {
    return res.status(401).json({ error: 'Unauthorized: invalid or missing CMS API token' });
  }
  next();
}

module.exports = {
  securityHeaders,
  requestLogger,
  createRateLimiter,
  requireApiToken,
};
