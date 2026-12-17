const test = require('node:test');
const assert = require('node:assert/strict');
const { createRateLimiter, requireApiToken } = require('../middleware');

test('rate limiter enforces maxRequests', () => {
  const limiter = createRateLimiter({ maxRequests: 2, windowMs: 60_000 });
  const req = { headers: {}, ip: '127.0.0.1' };
  let passed = 0;
  const res = {
    statusCode: 200,
    headers: {},
    setHeader(k, v) { this.headers[k] = v; },
    status(c) { this.statusCode = c; return { json: (b) => b }; },
  };
  limiter(req, res, () => { passed += 1; });
  limiter(req, res, () => { passed += 1; });
  limiter(req, res, () => { passed += 1; });
  assert.equal(passed, 2);
  assert.equal(res.statusCode, 429);
});

test('requireApiToken passes when CMS_API_TOKEN is unset and blocks wrong token when set', () => {
  delete process.env.CMS_API_TOKEN;
  let called = false;
  requireApiToken({ headers: {} }, {}, () => { called = true; });
  assert.equal(called, true);

  process.env.CMS_API_TOKEN = 'secret123';
  let statusCode = 200;
  requireApiToken(
    { headers: { authorization: 'Bearer wrong' } },
    { status(c) { statusCode = c; return { json: (b) => b }; } },
    () => {},
  );
  assert.equal(statusCode, 401);
  delete process.env.CMS_API_TOKEN;
});
