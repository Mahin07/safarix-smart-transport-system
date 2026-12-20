import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import express from 'express';
import { resolveTrustProxySetting } from './trustProxy.js';
import { createLoginRateLimiter } from '../middleware/loginRateLimit.js';

const checks = [];
const check = async (name, callback) => {
  await callback();
  checks.push(name);
  console.log(`PASS ${name}`);
};

const startServer = async (app) => {
  const server = createServer(app);
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  return { server, baseUrl: `http://127.0.0.1:${server.address().port}` };
};

const get = (baseUrl, path, forwardedFor) => fetch(`${baseUrl}${path}`, {
  headers: forwardedFor ? { 'X-Forwarded-For': forwardedFor } : {},
});

// The request reaches Express from a local proxy (the socket peer, 127.0.0.1)
// after Cloudflare and Render's balancer have appended their entries.
const CLOUDFLARE = '172.70.1.1';
const RENDER_BALANCER = '10.196.0.1';
const chainFor = (client, fakeLeftMost) => [fakeLeftMost, client, CLOUDFLARE, RENDER_BALANCER]
  .filter(Boolean)
  .join(', ');

await check('unset or blank TRUST_PROXY_HOPS keeps Express default (trust nothing)', () => {
  assert.equal(resolveTrustProxySetting({}), false);
  assert.equal(resolveTrustProxySetting({ TRUST_PROXY_HOPS: '' }), false);
  assert.equal(resolveTrustProxySetting({ TRUST_PROXY_HOPS: '   ' }), false);
  assert.equal(resolveTrustProxySetting({ TRUST_PROXY_HOPS: '0' }), false);
});

await check('a hop count is returned as a number', () => {
  assert.equal(resolveTrustProxySetting({ TRUST_PROXY_HOPS: '1' }), 1);
  assert.equal(resolveTrustProxySetting({ TRUST_PROXY_HOPS: ' 3 ' }), 3);
  assert.equal(resolveTrustProxySetting({ TRUST_PROXY_HOPS: '10' }), 10);
});

await check('spoofable or malformed values stop startup', () => {
  for (const value of ['true', 'TRUE', 'yes', '-1', '1.5', '3 hops', 'loopback', '11', '999']) {
    assert.throws(() => resolveTrustProxySetting({ TRUST_PROXY_HOPS: value }), /TRUST_PROXY_HOPS/, value);
  }
});

const servers = [];
try {
  await check('with 3 trusted hops req.ip is the real client, not a forged left-most entry', async () => {
    const app = express();
    app.set('trust proxy', resolveTrustProxySetting({ TRUST_PROXY_HOPS: '3' }));
    app.get('/ip', (req, res) => res.json({ ip: req.ip }));
    const { server, baseUrl } = await startServer(app);
    servers.push(server);

    const honest = await (await get(baseUrl, '/ip', chainFor('198.51.100.20'))).json();
    assert.equal(honest.ip, '198.51.100.20');

    const forged = await (await get(baseUrl, '/ip', chainFor('198.51.100.20', '203.0.113.7'))).json();
    assert.equal(forged.ip, '198.51.100.20');
  });

  await check('without the setting every user shares the proxy address (the bug being fixed)', async () => {
    const app = express();
    app.set('trust proxy', resolveTrustProxySetting({}));
    app.get('/ip', (req, res) => res.json({ ip: req.ip }));
    const { server, baseUrl } = await startServer(app);
    servers.push(server);

    const first = await (await get(baseUrl, '/ip', chainFor('198.51.100.20'))).json();
    const second = await (await get(baseUrl, '/ip', chainFor('198.51.100.30'))).json();
    assert.equal(first.ip, second.ip);
  });

  await check('login limiter counts each user separately and ignores forged addresses', async () => {
    const app = express();
    app.set('trust proxy', resolveTrustProxySetting({ TRUST_PROXY_HOPS: '3' }));
    const limiter = createLoginRateLimiter({ getConfig: () => ({ windowMs: 60_000, maxRequests: 2 }) });
    app.get('/login', limiter, (req, res) => res.status(401).json({ success: false }));
    const { server, baseUrl } = await startServer(app);
    servers.push(server);

    // One attacker rotates a fake left-most address on every attempt.
    const attackerStatuses = [];
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      const response = await get(baseUrl, '/login', chainFor('198.51.100.66', `203.0.113.${attempt}`));
      attackerStatuses.push(response.status);
    }
    assert.deepEqual(attackerStatuses, [401, 401, 429]);

    // A different real user is unaffected by the attacker's lockout.
    const otherUser = await get(baseUrl, '/login', chainFor('198.51.100.77'));
    assert.equal(otherUser.status, 401);
  });
} finally {
  await Promise.all(servers.map((server) => new Promise((resolve) => server.close(resolve))));
}

console.log(`${checks.length}/${checks.length} trust proxy checks passed`);
