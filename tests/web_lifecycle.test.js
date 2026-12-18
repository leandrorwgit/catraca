const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const http = require('node:http');
const { once } = require('node:events');
const { ticketStatusLabel } = require('../ticket-status');

test('vitrine, parceiro, gestão, check-in e cancelamento compartilham o ciclo do ticket', async t => {
  const dir=fs.mkdtempSync(path.join(__dirname,'.tmp-web-'));
  const dataFile=path.join(dir,'data/db.json');
  const port=20000+Math.floor(Math.random()*10000);
  const child=spawn(process.execPath,[path.resolve(__dirname,'../server.js')],{env:{...process.env,PORT:String(port),CATRACA_DATA_FILE:dataFile,GATEWAY_FAST_MS:'100',GATEWAY_SLOW_MS:'400'},cwd:dir,stdio:'ignore'});
  t.after(async()=>{if(child.exitCode===null){child.kill();await once(child,'exit');}fs.rmSync(dir,{recursive:true,force:true});});
  const request=(method,route,{form,json,cookie,key='catraca-parceiro-dev'}={})=>new Promise((resolve,reject)=>{
    const data=form?new URLSearchParams(form).toString():json?JSON.stringify(json):'';
    const headers={};if(form)headers['Content-Type']='application/x-www-form-urlencoded';if(json)headers['Content-Type']='application/json';if(data)headers['Content-Length']=Buffer.byteLength(data);if(cookie)headers.Cookie=cookie;if(key!==null)headers['X-Api-Key']=key;
    const req=http.request({hostname:'127.0.0.1',port,path:route,method,headers},res=>{let body='';res.on('data',x=>body+=x);res.on('end',()=>resolve({status:res.statusCode,body,headers:res.headers,json:()=>JSON.parse(body)}));});req.on('error',reject);req.end(data);
  });
  let ready=false;for(let i=0;i<50;i++){try{await request('GET','/');ready=true;break;}catch{await new Promise(r=>setTimeout(r,50));}}assert.ok(ready,'server started');
  const login=async(email,password)=>{const r=await request('POST','/login',{form:{email,password}});assert.equal(r.status,302);return r.headers['set-cookie'][0].split(';')[0];};
  const org=await login('org-a@example.com','organizador123');
  const date=new Date(Date.now()+2*86400000), pad=n=>String(n).padStart(2,'0');
  const startsAt=`${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  const fields={name:'E2E Jornada Catraca',startsAt,venue:'Sala A',capacity:'2',price:'100.00'};
  const yesterday=new Date(Date.now()-86400000), past=`${yesterday.getFullYear()}-${pad(yesterday.getMonth()+1)}-${pad(yesterday.getDate())}T${pad(yesterday.getHours())}:${pad(yesterday.getMinutes())}`;
  assert.equal((await request('POST','/events',{cookie:org,form:{...fields,name:'Evento no passado',startsAt:past}})).status,422,'past event start is rejected');
  const created=await request('POST','/events',{cookie:org,form:fields});assert.equal(created.status,302);const eventId=created.headers.location.split('/').at(-1);
  assert.equal((await request('POST',`/events/${eventId}/edit`,{cookie:org,form:{...fields,startsAt:past}})).status,422,'past start time is rejected on edit too');
  assert.equal((await request('POST',`/events/${eventId}/edit`,{cookie:org,form:{...fields,price:'0.00'}})).status,422,'zero event price is rejected');
  assert.equal((await request('GET','/api/partner/events')).json().some(e=>e.id===eventId),false,'draft is hidden from partner API');
  assert.equal((await request('GET','/')).body.includes(fields.name),false,'draft is hidden from the storefront');
  assert.equal((await request('POST',`/events/${eventId}/publish`,{cookie:org})).status,302);
  let listed=(await request('GET','/api/partner/events')).json().find(e=>e.id===eventId);assert.equal(listed.availableSeats,2);assert.equal(listed.priceCents,10000);

  const orgB=await login('org-b@example.com','organizador123');
  const otherEvent=(await request('POST','/events',{cookie:orgB,form:{...fields,name:'Evento de B',capacity:'1',price:'20.00'}}));assert.equal(otherEvent.status,302);
  const otherId=otherEvent.headers.location.split('/').at(-1);
  assert.equal((await request('POST',`/events/${otherId}/publish`,{cookie:orgB})).status,302);
  const foreign=(await request('POST',`/api/partner/events/${otherId}/purchases`,{json:{buyerEmail:'foreign@example.com',cardNumber:'4000000000000001'}})).json();
  for(let i=0;i<20;i++){await new Promise(r=>setTimeout(r,30));if((await request('GET',`/api/partner/tickets/${foreign.ticketId}`)).json().status==='confirmed')break;}

  const participant=await login('participante@example.com','participante123');
  const signup=await request('POST','/signup',{form:{name:'Conta de teste',email:'novo-participante@example.com',password:'novo1234'}});assert.equal(signup.status,200);
  assert.equal((await request('POST','/signup',{form:{name:'Duplicado',email:'novo-participante@example.com',password:'novo1234'}})).status,400);
  const newParticipant=await login('novo-participante@example.com','novo1234');
  assert.equal((await request('POST','/logout',{cookie:newParticipant})).status,302);
  assert.equal((await request('GET','/tickets',{cookie:newParticipant})).status,401);
  const ticketCount=JSON.parse(fs.readFileSync(dataFile,'utf8')).tickets.length;
  assert.equal((await request('POST',`/events/${eventId}/buy`,{cookie:participant,form:{cardNumber:'123'}})).status,422);
  assert.equal((await request('POST',`/api/partner/events/${eventId}/purchases`,{json:{buyerEmail:'bad@example.com',cardNumber:'123'}})).status,422);
  assert.equal(JSON.parse(fs.readFileSync(dataFile,'utf8')).tickets.length,ticketCount,'invalid cards do not create tickets');
  assert.equal((await request('POST',`/events/${eventId}/buy`,{cookie:participant,form:{cardNumber:'4000000000000001'}})).status,302);
  let mine=(await request('GET','/tickets',{cookie:participant})).body;assert.match(mine,/pendente/);
  const webCode=mine.match(/<strong>([A-F0-9]{8})<\/strong>/)?.[1];assert.ok(webCode,'ticket code is shown');
  for(let i=0;i<20&&!mine.includes('confirmado');i++){await new Promise(r=>setTimeout(r,30));mine=(await request('GET','/tickets',{cookie:participant})).body;}
  assert.match(mine,/confirmado/);
  const apiBuy=async(card)=>request('POST',`/api/partner/events/${eventId}/purchases`,{json:{buyerEmail:'partner@example.com',cardNumber:card}});
  const second=(await apiBuy('4000000000000001')).json();assert.equal(second.status,'pending');
  for(let i=0;i<20;i++){await new Promise(r=>setTimeout(r,30));const status=(await request('GET',`/api/partner/tickets/${second.ticketId}`)).json().status;if(status==='confirmed')break;}
  const tooSmall=await request('POST',`/events/${eventId}/edit`,{cookie:org,form:{...fields,capacity:'1'}});assert.equal(tooSmall.status,422,'capacity cannot fall below occupied seats');
  assert.equal((await request('POST',`/events/${eventId}/edit`,{cookie:org,form:{...fields,capacity:'0'}})).status,422,'capacity must remain at least one');
  const revised=await request('POST',`/events/${eventId}/edit`,{cookie:org,form:{...fields,capacity:'3',price:'150.00'}});assert.equal(revised.status,302);
  const third=(await apiBuy('4000000000000001')).json();assert.equal(third.status,'pending');
  for(let i=0;i<20;i++){await new Promise(r=>setTimeout(r,30));const status=(await request('GET',`/api/partner/tickets/${third.ticketId}`)).json().status;if(status==='confirmed')break;}
  let panel=(await request('GET',`/manage/${eventId}`,{cookie:org})).body;
  assert.match(panel,/Confirmados 3/);assert.match(panel,/Pendentes 0/);assert.match(panel,/Check-ins 0/);assert.match(panel,/Receita R\$ 350,00/);assert.match(panel,/Vagas disponíveis 0/);assert.match(panel,/Estornados 0/);
  assert.match((await request('GET','/')).body,/Ingressos esgotados/);
  const check=async(code)=>request('POST',`/events/${eventId}/checkin`,{cookie:org,form:{code}});
  assert.ok(decodeURIComponent((await check(webCode)).headers.location).includes('Entrada liberada'));
  assert.ok(decodeURIComponent((await check(webCode)).headers.location).includes('Ingresso já utilizado'));
  assert.ok(decodeURIComponent((await check('ZZZZZZZZ')).headers.location).includes('Ingresso inválido para este evento'));
  assert.ok(decodeURIComponent((await check(foreign.code)).headers.location).includes('Ingresso inválido para este evento'),'ticket from another event is rejected');
  assert.match((await request('GET',`/manage/${eventId}`,{cookie:org})).body,/Check-ins 1/);

  assert.equal((await request('POST',`/events/${eventId}/edit`,{cookie:org,form:{...fields,capacity:'4',price:'150.00'}})).status,302);
  const pending=(await apiBuy('4000000000000004')).json();assert.equal(pending.status,'pending');
  assert.ok(decodeURIComponent((await check(pending.code)).headers.location).includes('Ingresso não confirmado'));
  assert.equal((await request('POST',`/events/${eventId}/cancel`,{cookie:org})).status,302);
  assert.equal((await request('GET',`/events/${eventId}/edit`,{cookie:org})).status,404,'cancelled event cannot be edited');
  assert.equal((await request('POST',`/events/${eventId}/edit`,{cookie:org,form:{...fields,capacity:'5'}})).status,404,'cancelled event rejects edit submissions');
  assert.equal((await request('GET','/api/partner/events')).json().some(e=>e.id===eventId),false);
  assert.equal((await request('POST',`/api/partner/events/${eventId}/purchases`,{json:{buyerEmail:'again@example.com',cardNumber:'4000000000000001'}})).status,404);
  assert.equal((await request('GET',`/api/partner/tickets/${pending.ticketId}`)).json().status,'cancelled');
  assert.equal((await request('GET',`/api/partner/tickets/${second.ticketId}`)).json().status,'refunded');
  assert.ok(decodeURIComponent((await check(webCode)).headers.location).includes('Evento cancelado'));
  assert.ok(decodeURIComponent((await check('ZZZZZZZZ')).headers.location).includes('Ingresso inválido para este evento'),'invalid-code precedence applies after cancellation');
  await new Promise(r=>setTimeout(r,450));
  assert.equal((await request('GET',`/api/partner/tickets/${pending.ticketId}`)).json().status,'cancelled','late gateway response cannot change cancellation');
  panel=(await request('GET',`/manage/${eventId}`,{cookie:org})).body;
  assert.match(panel,/Confirmados 0/);assert.match(panel,/Pendentes 0/);assert.match(panel,/Check-ins 0/);assert.match(panel,/Vagas disponíveis 0/);assert.match(panel,/Receita R\$ 0,00/);assert.match(panel,/Estornados 3/);

  const hidden=await request('GET',`/manage/${eventId}`,{cookie:orgB});assert.equal(hidden.status,404);assert.equal(hidden.body.includes(fields.name),false);
  assert.equal((await request('GET','/organizer',{cookie:orgB})).body.includes(fields.name),false);
  assert.equal((await request('GET',`/manage/${eventId}`)).status,403);
  assert.equal((await request('GET',`/manage/${eventId}`,{cookie:participant})).status,403);
});

test('ticket statuses display Portuguese labels while API values stay stable', () => {
  assert.deepEqual(['pending','confirmed','declined','cancelled','refunded'].map(ticketStatusLabel), ['pendente','confirmado','recusado','cancelado','estornado']);
});
