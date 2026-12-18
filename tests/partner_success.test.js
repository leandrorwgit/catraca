const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const http = require('node:http');
const { once } = require('node:events');

test('partner API lists published events and returns purchase and ticket contract fields', async t => {
  const dir = fs.mkdtempSync(path.join(__dirname, '.tmp-success-'));
  const dataFile = path.join(dir, 'data', 'db.json');
  const port = 60000 + Math.floor(Math.random() * 1000);
  const eventId = 'evt_partner_contract';
  const child = spawn(process.execPath, [path.resolve(__dirname, '../server.js')], {
    env: { ...process.env, PORT: String(port), CATRACA_DATA_FILE: dataFile, GATEWAY_FAST_MS: '2000', GATEWAY_SLOW_MS: '5000' },
    cwd: dir,
    stdio: 'ignore'
  });
  t.after(async () => {
    if (child.exitCode === null) { child.kill(); await once(child, 'exit'); }
    fs.rmSync(dir, { recursive: true, force: true });
  });
  const call = (method, route, body) => new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : '';
    const req = http.request({
      hostname: '127.0.0.1', port, path: route, method,
      headers: { 'X-Api-Key': 'catraca-parceiro-dev', 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }
    }, res => {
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

  const db = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  db.events.push({ id: eventId, ownerId: 'seed-owner', name: 'Show de contrato', venue: 'Sala A',
    startsAt: new Date(Date.now() + 86400000).toISOString(), capacity: 2, priceCents: 4500,
    published: true, cancelled: false });
  db.events.push({ id: 'evt_draft', ownerId: 'seed-owner', name: 'Rascunho', venue: 'Sala B',
    startsAt: new Date(Date.now() + 86400000).toISOString(), capacity: 1, priceCents: 1000,
    published: false, cancelled: false });
  fs.writeFileSync(dataFile, JSON.stringify(db));

  const list = await call('GET', '/api/partner/events');
  assert.equal(list.status, 200);
  assert.deepEqual(list.body, [{ id: eventId, name: 'Show de contrato', startsAt: db.events.find(event => event.id === eventId).startsAt,
    priceCents: 4500, availableSeats: 2 }]);

  const purchase = await call('POST', `/api/partner/events/${eventId}/purchases`, {
    buyerEmail: 'api-buyer@example.com', cardNumber: '4000000000000004'
  });
  assert.equal(purchase.status, 202);
  assert.deepEqual(Object.keys(purchase.body).sort(), ['code', 'status', 'ticketId']);
  assert.match(purchase.body.ticketId, /^tkt_/);
  assert.match(purchase.body.code, /^[A-F0-9]{8}$/);
  assert.equal(purchase.body.status, 'pending');

  const afterPurchase = await call('GET', '/api/partner/events');
  assert.equal(afterPurchase.body[0].availableSeats, 1);
  const ticket = await call('GET', `/api/partner/tickets/${purchase.body.ticketId}`);
  assert.equal(ticket.status, 200);
  assert.deepEqual(ticket.body, { ticketId: purchase.body.ticketId, code: purchase.body.code,
    eventId, status: 'pending', checkedIn: false });
});


