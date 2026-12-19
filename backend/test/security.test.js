'use strict';
process.env.NODE_ENV = 'test';
process.env.API_RATE_LIMIT = '2';
const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const cfg = require('../config');
cfg.rateLimit = true;
const { createApp } = require('../app');
const { isAllowedOrigin } = require('../middleware/security');
const { issueSession } = require('../middleware/auth');
const User = require('../models/User');
const v = require('../utils/validate');

test('production only accepts configured origins', () => {
  cfg.isProd = true;
  const req = { get: () => 'campus.example' };
  try {
    assert.equal(isAllowedOrigin('http://campus.example', req), false);
    assert.equal(isAllowedOrigin('https://campus.example', req), false);
    assert.equal(isAllowedOrigin(cfg.appUrl, req), true);
  } finally { cfg.isProd = false; }
});

test('cookie changes do not reset the IP budget', async () => {
  const app = createApp();
  for (const i of [1, 2, 3]) {
    await request(app).get('/api/health').set('Cookie', 'ev_user=' + i)
      .expect('Cache-Control', 'no-store').expect(i === 3 ? 429 : 200);
  }
});

test('admin HTML requires a live admin account on both hosts', async (t) => {
  require('../middleware/security').apiLimiter.resetKey('::ffff:127.0.0.1');
  require('../middleware/security').apiLimiter.resetKey('127.0.0.1');
  t.mock.method(require('../middleware/security'), 'requireDb', (req, res, next) => next());
  const app = createApp();
  let role = 'student';
  const account = { _id: '123456789012345678901234' };
  t.mock.method(User, 'findById', () => ({ select: () => ({ ...account, role }) }));
  let cookie;
  issueSession({ cookie: (k, val) => { cookie = k + '=' + val; } }, account, 'admin');
  await request(app).get('/admin.html').timeout(1000).expect(401);
  await request(app).get('/api/admin-page').timeout(1000).set('Cookie', cookie).expect(403);
  role = 'admin';
  for (const path of ['/admin.html', '/api/admin-page']) {
    await request(app).get(path).timeout(1000).set('Cookie', cookie).expect('Cache-Control', /no-store/).expect(200, /Admin Panel/);
  }
});

test('reject multi-recipient addresses and embedded controls', () => {
  assert.throws(() => v.email('abc,def@example.com'));
  assert.throws(() => v.string('a\nb', 'name'));
});
