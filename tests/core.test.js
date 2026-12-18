const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const http = require('node:http');
const { once } = require('node:events');
const { generateUniqueCode } = require('../ticket-code');
const { generateUniqueTicketId } = require('../ticket-id');

test('API protege rotas e serializa compras sem exceder lotação', async t => {
  const dir = fs.mkdtempSync(path.join(__dirname, '.tmp-'));
  const port = 31000 + Math.floor(Math.random()*10000);
  const dbPath=path.join(dir,'data/db.json'),future=new Date(Date.now()+86400000).toISOString();
  fs.mkdirSync(path.dirname(dbPath),{recursive:true});
  fs.writeFileSync(dbPath,JSON.stringify({users:[],events:[1,2].map(round=>({id:`evt_test_${round}`,ownerId:'x',name:'Teste',venue:'Sala',startsAt:future,capacity:5,priceCents:1000,published:true,cancelled:false})),tickets:[]}));
  const child = spawn(process.execPath, [path.resolve(__dirname, '../server.js')], { env: { ...process.env, PORT: String(port), CATRACA_DATA_FILE:dbPath, GATEWAY_FAST_MS:'30', GATEWAY_SLOW_MS:'50' }, cwd:dir, stdio:'ignore' });
  t.after(async()=>{if(child.exitCode===null){child.kill();await once(child,'exit');}fs.rmSync(dir,{recursive:true,force:true});});
  const call=(method,p,body,key='catraca-parceiro-dev')=>new Promise((resolve,reject)=>{const data=body?JSON.stringify(body):'';const req=http.request({hostname:'127.0.0.1',port,path:p,method,headers:{'X-Api-Key':key,'Content-Type':'application/json','Content-Length':Buffer.byteLength(data)}},res=>{let s='';res.on('data',d=>s+=d);res.on('end',()=>resolve({status:res.statusCode,body:s?JSON.parse(s):null}));});req.on('error',reject);req.end(data);});
  let ready=false; for(let i=0;i<40;i++){try{await call('GET','/api/partner/events');ready=true;break;}catch{await new Promise(r=>setTimeout(r,50));}} assert.ok(ready,'servidor iniciou');
  assert.deepEqual(await call('GET','/api/partner/events',null,'bad'),{status:401,body:{error:'unauthorized'}});
  for(let round=1;round<=2;round++){
    const eventId=`evt_test_${round}`;
    const results=await Promise.all(Array.from({length:30},(_,i)=>call('POST',`/api/partner/events/${eventId}/purchases`,{buyerEmail:`r${round}u${i}@example.com`,cardNumber:'4000000000000001'})));
    assert.equal(results.filter(x=>x.status===202).length,5,`round ${round}: five sales accepted`);assert.equal(results.filter(x=>x.status===409).length,25,`round ${round}: remaining requests sold out`);
  }
});

test('gateway responde de forma assíncrona e recusa libera a vaga', async t => {
  const dir = fs.mkdtempSync(path.join(__dirname, '.tmp-gateway-'));
  const port = 41000 + Math.floor(Math.random()*10000);
  const dataFile=path.join(dir,'data/db.json');
  const child = spawn(process.execPath, [path.resolve(__dirname, '../server.js')], { env: { ...process.env, PORT: String(port), CATRACA_DATA_FILE:dataFile, GATEWAY_FAST_MS:'150', GATEWAY_SLOW_MS:'300' }, cwd:dir, stdio:'ignore' });
  t.after(async()=>{if(child.exitCode===null){child.kill();await once(child,'exit');}fs.rmSync(dir,{recursive:true,force:true});});
  const call=(method,p,body)=>new Promise((resolve,reject)=>{const data=body?JSON.stringify(body):'';const req=http.request({hostname:'127.0.0.1',port,path:p,method,headers:{'X-Api-Key':'catraca-parceiro-dev','Content-Type':'application/json','Content-Length':Buffer.byteLength(data)}},res=>{let s='';res.on('data',d=>s+=d);res.on('end',()=>resolve({status:res.statusCode,body:s?JSON.parse(s):null}));});req.on('error',reject);req.end(data);});
  let ready=false; for(let i=0;i<40;i++){try{await call('GET','/api/partner/events');ready=true;break;}catch{await new Promise(r=>setTimeout(r,50));}} assert.ok(ready,'servidor iniciou');
  const db=JSON.parse(fs.readFileSync(dataFile,'utf8'));
  db.events.push({id:'evt_decline',ownerId:'seed',name:'Decline test',venue:'Sala',startsAt:new Date(Date.now()+86400000).toISOString(),capacity:1,priceCents:1200,published:true,cancelled:false});
  fs.writeFileSync(dataFile,JSON.stringify(db));
  const purchase=await call('POST','/api/partner/events/evt_decline/purchases',{buyerEmail:'buyer@example.com',cardNumber:'4000000000000002'});
  assert.equal(purchase.status,202);
  assert.equal(purchase.body.status,'pending');
  const immediate=await call('GET',`/api/partner/tickets/${purchase.body.ticketId}`);
  assert.equal(immediate.body.status,'pending','purchase response does not wait for gateway');
  assert.equal((await call('GET','/api/partner/events')).body[0].availableSeats,0,'pending ticket reserves the seat');
  let declined=false;
  for(let i=0;i<20;i++){
    await new Promise(r=>setTimeout(r,50));
    const ticket=await call('GET',`/api/partner/tickets/${purchase.body.ticketId}`);
    if(ticket.body.status==='declined'){declined=true;break;}
  }
  assert.ok(declined,'gateway eventually declines the ticket');
  const events=await call('GET','/api/partner/events');
  assert.equal(events.body[0].availableSeats,1,'declined ticket releases the seat');
});

test('gateway aprova de forma assíncrona e ingresso confirmado continua ocupando vaga', async t => {
  const dir = fs.mkdtempSync(path.join(__dirname, '.tmp-approve-'));
  const port = 51000 + Math.floor(Math.random()*10000);
  const dataFile=path.join(dir,'data/db.json');
  const child = spawn(process.execPath, [path.resolve(__dirname, '../server.js')], { env: { ...process.env, PORT: String(port), CATRACA_DATA_FILE:dataFile, GATEWAY_FAST_MS:'150', GATEWAY_SLOW_MS:'300' }, cwd:dir, stdio:'ignore' });
  t.after(async()=>{if(child.exitCode===null){child.kill();await once(child,'exit');}fs.rmSync(dir,{recursive:true,force:true});});
  const call=(method,p,body)=>new Promise((resolve,reject)=>{const data=body?JSON.stringify(body):'';const req=http.request({hostname:'127.0.0.1',port,path:p,method,headers:{'X-Api-Key':'catraca-parceiro-dev','Content-Type':'application/json','Content-Length':Buffer.byteLength(data)}},res=>{let s='';res.on('data',d=>s+=d);res.on('end',()=>resolve({status:res.statusCode,body:s?JSON.parse(s):null}));});req.on('error',reject);req.end(data);});
  let ready=false; for(let i=0;i<40;i++){try{await call('GET','/api/partner/events');ready=true;break;}catch{await new Promise(r=>setTimeout(r,50));}} assert.ok(ready,'servidor iniciou');
  const db=JSON.parse(fs.readFileSync(dataFile,'utf8'));
  db.events.push({id:'evt_approve',ownerId:'seed',name:'Approval test',venue:'Sala',startsAt:new Date(Date.now()+86400000).toISOString(),capacity:1,priceCents:1200,published:true,cancelled:false});
  fs.writeFileSync(dataFile,JSON.stringify(db));
  const purchase=await call('POST','/api/partner/events/evt_approve/purchases',{buyerEmail:'buyer@example.com',cardNumber:'4000000000000001'});
  assert.equal(purchase.status,202);
  assert.equal(purchase.body.status,'pending');
  const eventsBefore=await call('GET','/api/partner/events');
  assert.equal(eventsBefore.body[0].availableSeats,0,'pending ticket reserves the only seat');
  let confirmed=false;
  for(let i=0;i<20;i++){
    await new Promise(r=>setTimeout(r,50));
    const ticket=await call('GET',`/api/partner/tickets/${purchase.body.ticketId}`);
    if(ticket.body.status==='confirmed'){confirmed=true;break;}
  }
  assert.ok(confirmed,'gateway eventually confirms the ticket');
  const eventsAfter=await call('GET','/api/partner/events');
  assert.equal(eventsAfter.body[0].availableSeats,0,'confirmed ticket continues to occupy the seat');
});

test('ticket code generator retries collisions using injected generator', () => {
  const candidates = ['DUPLICATE', 'UNIQUE'];
  const calls = [];
  const result = generateUniqueCode(['DUPLICATE'], () => {
    const candidate = candidates.shift();
    calls.push(candidate);
    return candidate;
  });
  assert.equal(result, 'UNIQUE');
  assert.deepEqual(calls, ['DUPLICATE', 'UNIQUE']);
});
test('ticket ID generator retries collisions using injected generator', () => {
  const candidates = ['tkt_existing', 'tkt_fresh'];
  const calls = [];
  const result = generateUniqueTicketId(['tkt_existing'], () => {
    const candidate = candidates.shift();
    calls.push(candidate);
    return candidate;
  });
  assert.equal(result, 'tkt_fresh');
  assert.deepEqual(calls, ['tkt_existing', 'tkt_fresh']);
});