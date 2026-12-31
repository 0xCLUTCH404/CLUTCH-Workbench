import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { once } from 'node:events';
import { createWorkbenchServer } from '../server.mjs';

test('local server enforces host, origin and public asset boundaries', async () => {
  const server = createWorkbenchServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const port = server.address().port;
  const host = `127.0.0.1:${port}`;
  function request(path, headers = {}, method = 'GET') {
    return new Promise((resolve, reject) => {
      const req = http.request({host:'127.0.0.1', port, path, method, headers: {Host:host,...headers}}, res => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => resolve({status:res.statusCode,headers:res.headers,body}));
      });
      req.on('error', reject);
      req.end();
    });
  }
  try {
    assert.equal((await request('/')).status, 200);
    const head = await request('/', {}, 'HEAD');
    assert.equal(head.status, 200);
    assert.equal(head.body, '');
    assert.equal(head.headers['x-frame-options'], 'DENY');
    assert.equal((await request('/', {Host:'example.invalid'})).status,403);
    assert.equal((await request('/', {Origin:'http://example.invalid'})).status,403);
    assert.equal((await request('/', {Origin:`http://${host}`})).status,200);
    assert.equal((await request('/README.md')).status,404);
    assert.equal((await request('/%2e%2e%2fREADME.md')).status,404);
    assert.equal((await request('http://example.invalid/')).status,400);
    assert.equal((await request('/', {}, 'POST')).status,405);
    assert.equal(server.headersTimeout,10000);
    assert.equal(server.requestTimeout,15000);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
