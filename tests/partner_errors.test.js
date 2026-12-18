const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const http = require('node:http');
const { once } = require('node:events');

test('partner API enforces auth and error precedence across all routes', async t => {
  const dir = fs.mkdtempSync(path.join(__dirname, '.tmp-errors-'));
  const dataFile = path.join(dir, 'data', 'db.json');
  const port = 61000 + Math.floor(Math.random() * 1000);
  const child = spawn(process.execPath, [path.resolve(__dirname, '../server.js')], {
    env: { ...process.env, PORT: String(port), CATRACA_DATA_FILE: dataFile }, cwd: dir, stdio: 'ignore'
  });
  t.after(async () => {
    if (child.exitCode === null) { child.kill(); await once(child, 'exit'); }
    fs.rmSync(dir, { recursive: true, force: true });
  });
  const call = (method, route, body, key = 'catraca-parceiro-dev') => new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : '';
    const headers = { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) };
    if (key !== null) headers['X-Api-Key'] = key;
    const req = http.request({ hostname: '127.0.0.1', port, path: route, method, headers }, res => {
      let content = '';
      res.on('data', chunk => content += chunk);
      res.on('end', () => resolve({ status: res.statusCode, body: content ? JSON.parse(content) : null }));
    });
    req.on('error', reject);
    req.end(data);
  });
  let ready = false;
  for (let attempt = 0; attempt < 50; attempt++) {
    try { await call('GET', '/api/partner/events'); ready = true; break; }
    catch { await new Promise(resolve => setTimeout(resolve, 50)); }
  }
  assert.ok(ready, 'isolated server started');
  const routes = [
    ['GET', '/api/partner/events'],
    ['POST', '/api/partner/events/missing/purchases', { buyerEmail: 'buyer@example.com', cardNumber: '4000000000000001' }],
    ['GET', '/api/partner/tickets/missing']
  ];
  for (const [method, route, body] of routes) {
    assert.deepEqual(await call(method, route, body, null), { status: 401, body: { error: 'unauthorized' } }, `missing key: ${route}`);
    assert.deepEqual(await call(method, route, body, 'invalid-key'), { status: 401, body: { error: 'unauthorized' } }, `invalid key: ${route}`);
  }
  assert.deepEqual(await call('POST', '/api/partner/events/missing/purchases', { buyerEmail: 'bad-email', cardNumber: '123' }),
    { status: 422, body: { error: 'invalid_request' } });
  assert.deepEqual(await call('POST', '/api/partner/events/missing/purchases', { buyerEmail: 'buyer@example.com', cardNumber: '4000000000000001' }),
    { status: 404, body: { error: 'event_not_available' } });
  assert.deepEqual(await call('GET', '/api/partner/tickets/missing'), { status: 404, body: { error: 'ticket_not_found' } });
});

