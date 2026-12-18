const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const http = require('node:http');
const { once } = require('node:events');

test('partner purchase rejects non-string and non-object JSON before event lookup or ticket creation', async t => {
  const dir = fs.mkdtempSync(path.join(__dirname, '.tmp-strict-'));
  const dataFile = path.join(dir, 'data', 'db.json');
  const port = 62000 + Math.floor(Math.random() * 1000);
  const child = spawn(process.execPath, [path.resolve(__dirname, '../server.js')], {
    env: { ...process.env, PORT: String(port), CATRACA_DATA_FILE: dataFile }, cwd: dir, stdio: 'ignore'
  });
  t.after(async () => {
    if (child.exitCode === null) { child.kill(); await once(child, 'exit'); }
    fs.rmSync(dir, { recursive: true, force: true });
  });
  const send = raw => new Promise((resolve, reject) => {
    const req = http.request({ hostname: '127.0.0.1', port, path: '/api/partner/events/unknown/purchases', method: 'POST',
      headers: { 'X-Api-Key': 'catraca-parceiro-dev', 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(raw) } }, res => {
      let body = ''; res.on('data', chunk => body += chunk);
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(body) }));
    });
    req.on('error', reject); req.end(raw);
  });
  let ready = false;
  for (let attempt = 0; attempt < 50; attempt++) {
    try { await send('{}'); ready = true; break; }
    catch { await new Promise(resolve => setTimeout(resolve, 50)); }
  }
  assert.ok(ready, 'isolated server started');
  for (const raw of [
    '{"buyerEmail":"buyer@example.com","cardNumber":4000000000000001}',
    '[]', 'null', '42', '{invalid json'
  ]) {
    assert.deepEqual(await send(raw), { status: 422, body: { error: 'invalid_request' } }, `invalid payload ${raw}`);
  }
  const db = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  assert.equal(db.tickets.length, 0, 'invalid requests did not create tickets');
});
