const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { URL } = require('node:url');
const { isValidPartnerPurchase } = require('./purchase-validation');
const { generateUniqueCode } = require('./ticket-code');
const { generateUniqueTicketId } = require('./ticket-id');
const { ticketStatusLabel } = require('./ticket-status');

const PORT = Number(process.env.PORT || 3000);
const DATA = process.env.CATRACA_DATA_FILE || path.join(__dirname, 'data', 'db.json');
const KEY = process.env.PARTNER_API_KEY || 'catraca-parceiro-dev';
const FAST = Number(process.env.GATEWAY_FAST_MS || 3000);
const SLOW = Number(process.env.GATEWAY_SLOW_MS || 35000);
const sessions = new Map();
fs.mkdirSync(path.dirname(DATA), { recursive: true });
if (!fs.existsSync(DATA)) fs.writeFileSync(DATA, JSON.stringify({ users: [], events: [], tickets: [] }, null, 2));
const read = () => JSON.parse(fs.readFileSync(DATA, 'utf8'));
const write = db => fs.writeFileSync(DATA, JSON.stringify(db, null, 2));
const id = prefix => prefix + '_' + crypto.randomBytes(5).toString('hex');
const hash = s => crypto.createHash('sha256').update(s).digest('hex');
const now = () => new Date();
const occupied = (db, eventId) => db.tickets.filter(t => t.eventId === eventId && ['pending','confirmed'].includes(t.status)).length;
const available = (db, e) => e.cancelled ? 0 : Math.max(0, e.capacity - occupied(db, e.id));
function seed() {
  const db = read();
  for (const [name,email,password,role] of [['Organizador A','org-a@example.com','organizador123','organizer'],['Organizador B','org-b@example.com','organizador123','organizer'],['Participante','participante@example.com','participante123','participant']]) {
    if (!db.users.some(u => u.email === email)) db.users.push({ id:id('usr'), name, email, password:hash(password), role });
  }
  write(db);
}
seed();
function send(res, status, body, headers={}) { res.writeHead(status, { 'Content-Type':'application/json; charset=utf-8', ...headers }); res.end(JSON.stringify(body)); }
function html(res, body, status=200) { res.writeHead(status, { 'Content-Type':'text/html; charset=utf-8' }); res.end(`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Catraca</title><style>body{font:16px system-ui;max-width:900px;margin:2rem auto;padding:0 1rem;color:#222}input,button{padding:.6rem;margin:.25rem}nav a{margin-right:1rem}article{border:1px solid #ddd;padding:1rem;margin:1rem 0}table{border-collapse:collapse}td,th{padding:.5rem;border:1px solid #ddd}.error{color:#a00}</style><nav><a href="/">Vitrine</a><a href="/organizer">Organizador</a><a href="/tickets">Meus ingressos</a><a href="/login">Entrar</a><form style="display:inline" method="post" action="/logout"><button>Sair</button></form></nav><hr>${body}</html>`); }
function cookies(req) { return Object.fromEntries((req.headers.cookie||'').split(';').map(x=>x.trim().split('=').map(decodeURIComponent)).filter(x=>x.length===2)); }
function user(req) { return sessions.get(cookies(req).sid); }
function parseBody(req) { return new Promise((resolve,reject)=>{ let s=''; req.on('data',d=>s+=d); req.on('end',()=>{ try { resolve(s ? Object.fromEntries(new URLSearchParams(s)) : {}); } catch(e){reject(e);} }); }); }
const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dtLocal = d => new Date(d).toLocaleString('pt-BR');
const money = cents => (cents/100).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
function schedulePayment(ticketId, card) {
  const suffix=card.slice(-4), delay=['0003','0004'].includes(suffix)?SLOW:FAST;
  const approve=['0001','0003'].includes(suffix);
  setTimeout(()=>{ const db=read(), t=db.tickets.find(x=>x.id===ticketId); if(!t||t.status!=='pending')return; const e=db.events.find(x=>x.id===t.eventId); if(!e||e.cancelled)return; t.status=approve?'confirmed':'declined'; write(db); }, delay).unref?.();
}
function ticketCreate(db,event,buyerEmail,userId,card) {
  const t={id:generateUniqueTicketId(db.tickets.map(x=>x.id)),code:generateUniqueCode(db.tickets.map(x=>x.code)),eventId:event.id,buyerEmail,userId,status:'pending',checkedIn:false,priceCents:event.priceCents,createdAt:new Date().toISOString()}; db.tickets.push(t); write(db); schedulePayment(t.id,card); return t;
}
function eventForm(e={}) { return `<h2>${e.id?'Editar evento':'Novo evento'}</h2><form method="post" action="${e.id?'/events/'+e.id+'/edit':'/events'}"><label>Nome <input name="name" required value="${esc(e.name)}"></label><label>Início <input name="startsAt" type="datetime-local" required value="${e.startsAt?new Date(e.startsAt).toISOString().slice(0,16):''}"></label><label>Local <input name="venue" required value="${esc(e.venue)}"></label><label>Lugares <input name="capacity" type="number" min="1" required value="${e.capacity||1}"></label><label>Preço (R$) <input name="price" type="number" min="0.01" step="0.01" required value="${e.priceCents?(e.priceCents/100).toFixed(2):''}"></label><button>Salvar</button></form>`; }
async function handle(req,res) {
 const url=new URL(req.url,'http://localhost'), p=url.pathname, method=req.method, u=user(req);
 if(p.startsWith('/api/partner/')) {
   if(req.headers['x-api-key']!==KEY) return send(res,401,{error:'unauthorized'});
   const db=read();
   if(method==='GET'&&p==='/api/partner/events') return send(res,200,db.events.filter(e=>e.published&&!e.cancelled).map(e=>({id:e.id,name:e.name,startsAt:e.startsAt,priceCents:e.priceCents,availableSeats:available(db,e)})));
   const purchase=p.match(/^\/api\/partner\/events\/([^/]+)\/purchases$/);
   if(method==='POST'&&purchase) { let b; try{b=JSON.parse(await new Promise((resolve,reject)=>{let x='';req.on('data',d=>x+=d);req.on('end',()=>resolve(x));req.on('error',reject)}));}catch{} if(!isValidPartnerPurchase(b))return send(res,422,{error:'invalid_request'}); const e=db.events.find(x=>x.id===purchase[1]&&x.published&&!x.cancelled); if(!e)return send(res,404,{error:'event_not_available'}); if(!available(db,e))return send(res,409,{error:'sold_out'}); const t=ticketCreate(db,e,b.buyerEmail,null,b.cardNumber); return send(res,202,{ticketId:t.id,code:t.code,status:t.status}); }
   const ticket=p.match(/^\/api\/partner\/tickets\/([^/]+)$/); if(method==='GET'&&ticket){const t=db.tickets.find(x=>x.id===ticket[1]);return t?send(res,200,{ticketId:t.id,code:t.code,eventId:t.eventId,status:t.status,checkedIn:t.checkedIn}):send(res,404,{error:'ticket_not_found'});}
   return send(res,404,{error:'not_found'});
 }
 if(method==='GET'&&p==='/') {const db=read();return html(res,`<h1>Eventos</h1>${db.events.filter(e=>e.published&&!e.cancelled).map(e=>`<article><h2>${esc(e.name)}</h2><p>${dtLocal(e.startsAt)} · ${esc(e.venue)} · R$ ${money(e.priceCents)}</p><p>${available(db,e)?available(db,e)+' vagas':'Ingressos esgotados'}</p>${available(db,e)&&u?.role==='participant'?`<form method="post" action="/events/${e.id}/buy"><label>Cartão (16 dígitos) <input name="cardNumber" required pattern="[0-9]{16}" value="4000000000000001"></label><button>Comprar</button></form>`:''}</article>`).join('')||'<p>Nenhum evento publicado.</p>'}`); }
 if(method==='GET'&&p==='/login')return html(res,`<h1>Entrar</h1><form method="post"><label>E-mail <input name="email" type="email" required></label><label>Senha <input name="password" type="password" required></label><button>Entrar</button></form><h2>Criar conta participante</h2><form method="post" action="/signup"><input name="name" placeholder="Nome" required><input name="email" type="email" placeholder="E-mail" required><input name="password" type="password" minlength="6" required><button>Cadastrar</button></form>`);
 if(method==='POST'&&p==='/signup'){const b=await parseBody(req),db=read();if(db.users.some(x=>x.email===b.email))return html(res,'E-mail já cadastrado',400);db.users.push({id:id('usr'),name:b.name,email:b.email,password:hash(b.password),role:'participant'});write(db);return html(res,'Conta criada. <a href="/login">Entre para continuar</a>');}
 if(method==='POST'&&p==='/login'){const b=await parseBody(req),v=read().users.find(x=>x.email===b.email&&x.password===hash(b.password));if(!v)return html(res,'Credenciais inválidas',401);const sid=crypto.randomBytes(24).toString('hex');sessions.set(sid,v);res.writeHead(302,{Location:v.role==='organizer'?'/organizer':'/','Set-Cookie':`sid=${sid}; HttpOnly; SameSite=Lax; Path=/`});return res.end();}
 if(method==='POST'&&p==='/logout'){sessions.delete(cookies(req).sid);res.writeHead(302,{Location:'/', 'Set-Cookie':'sid=; Max-Age=0; Path=/'});return res.end();}
 if(method==='GET'&&p==='/tickets'){if(!u||u.role!=='participant')return html(res,'Acesse com uma conta participante. <a href="/login">Entrar</a>',401);const db=read();return html(res,`<h1>Meus ingressos</h1>${db.tickets.filter(t=>t.userId===u.id).map(t=>{const e=db.events.find(x=>x.id===t.eventId);return `<article>${esc(e?.name)} · ${ticketStatusLabel(t.status)} · código <strong>${t.code}</strong>${t.checkedIn?' · check-in realizado':''}</article>`}).join('')}`);}
 if(method==='GET'&&p==='/organizer'){if(!u||u.role!=='organizer')return html(res,'Acesso não autorizado',403);const db=read();return html(res,`<h1>Meus eventos</h1><a href="/events/new">Criar evento</a>${db.events.filter(e=>e.ownerId===u.id).map(e=>`<article><a href="/manage/${e.id}">${esc(e.name)}</a> · ${e.published?'Publicado':'Rascunho'}${e.cancelled?' · Cancelado':''}</article>`).join('')}`);}
 if(p==='/events/new'&&method==='GET'){if(u?.role!=='organizer')return html(res,'Acesso não autorizado',403);return html(res,eventForm());}
 if(p==='/events'&&method==='POST'){if(u?.role!=='organizer')return html(res,'Acesso não autorizado',403);const b=await parseBody(req),d=new Date(b.startsAt),capacity=Number(b.capacity),priceCents=Math.round(Number(b.price)*100);if(!b.name||!b.venue||!Number.isFinite(d.getTime())||d<=now()||!Number.isInteger(capacity)||capacity<1||!Number.isFinite(priceCents)||priceCents<=0)return html(res,'Dados inválidos; data deve estar no futuro.',422);const db=read(),e={id:id('evt'),ownerId:u.id,name:b.name,venue:b.venue,startsAt:d.toISOString(),capacity,priceCents,published:false,cancelled:false};db.events.push(e);write(db);res.writeHead(302,{Location:'/manage/'+e.id});return res.end();}
 const manage=p.match(/^\/manage\/([^/]+)$/); if(manage&&method==='GET'){if(u?.role!=='organizer')return html(res,'Acesso não autorizado',403);const db=read(),e=db.events.find(x=>x.id===manage[1]&&x.ownerId===u.id);if(!e)return html(res,'Evento não encontrado',404);const ts=db.tickets.filter(t=>t.eventId===e.id);return html(res,`<h1>${esc(e.name)}</h1><p>${e.cancelled?'Cancelado':e.published?'Publicado':'Rascunho'} · ${esc(e.venue)} · ${dtLocal(e.startsAt)}</p><p>Confirmados ${ts.filter(t=>t.status==='confirmed').length} · Pendentes ${ts.filter(t=>t.status==='pending').length} · Check-ins ${ts.filter(t=>t.status==='confirmed'&&t.checkedIn).length} · Vagas disponíveis ${available(db,e)} · Receita R$ ${money(ts.filter(t=>t.status==='confirmed').reduce((a,t)=>a+t.priceCents,0))} · Estornados ${ts.filter(t=>t.status==='refunded').length}</p>${!e.cancelled?`<a href="/events/${e.id}/edit">Editar</a><form method="post" action="/events/${e.id}/publish"><button>Publicar</button></form><form method="post" action="/events/${e.id}/cancel"><button>Cancelar evento</button></form>${eventForm(e)}<h2>Check-in</h2><form method="post" action="/events/${e.id}/checkin"><input name="code" required><button>Validar ingresso</button></form>`:'<p>Evento cancelado; edição bloqueada.</p>'}<h2>Resultado check-in</h2>${url.searchParams.get('checkin')?`<p>${esc(url.searchParams.get('checkin'))}</p>`:''}<h2>Ingressos</h2>${ts.map(t=>`<p>${t.code} · ${ticketStatusLabel(t.status)} · ${esc(t.buyerEmail)}</p>`).join('')}`);}
 const edit=p.match(/^\/events\/([^/]+)\/edit$/);if(edit&&method==='GET'){if(u?.role!=='organizer')return html(res,'Acesso não autorizado',403);const e=read().events.find(x=>x.id===edit[1]&&x.ownerId===u.id);return e&&!e.cancelled?html(res,eventForm(e)):html(res,'Evento não encontrado ou cancelado',404);}
 const editPost=p.match(/^\/events\/([^/]+)\/edit$/);if(editPost&&method==='POST'){if(u?.role!=='organizer')return html(res,'Acesso não autorizado',403);const b=await parseBody(req),db=read(),e=db.events.find(x=>x.id===editPost[1]&&x.ownerId===u.id);if(!e||e.cancelled)return html(res,'Evento não encontrado ou cancelado',404);const date=new Date(b.startsAt),cap=Number(b.capacity),price=Math.round(Number(b.price)*100);if(!Number.isFinite(date.getTime())||date<=now()||!Number.isInteger(cap)||cap<1||cap<occupied(db,e.id)||!Number.isFinite(price)||price<=0)return html(res,'Dados inválidos; capacidade inferior às vagas ocupadas ou data inválida.',422);Object.assign(e,{name:b.name,venue:b.venue,startsAt:date.toISOString(),capacity:cap,priceCents:price});write(db);res.writeHead(302,{Location:'/manage/'+e.id});return res.end();}
 const publish=p.match(/^\/events\/([^/]+)\/publish$/);if(publish&&method==='POST'){if(u?.role!=='organizer')return html(res,'Acesso não autorizado',403);const db=read(),e=db.events.find(x=>x.id===publish[1]&&x.ownerId===u.id);if(!e||e.cancelled)return html(res,'Evento não encontrado',404);e.published=true;write(db);res.writeHead(302,{Location:'/manage/'+e.id});return res.end();}
 const cancel=p.match(/^\/events\/([^/]+)\/cancel$/);if(cancel&&method==='POST'){if(u?.role!=='organizer')return html(res,'Acesso não autorizado',403);const db=read(),e=db.events.find(x=>x.id===cancel[1]&&x.ownerId===u.id&&x.published&&!x.cancelled);if(!e)return html(res,'Evento não encontrado',404);e.cancelled=true;for(const t of db.tickets.filter(x=>x.eventId===e.id)){if(t.status==='pending')t.status='cancelled';if(t.status==='confirmed')t.status='refunded';}write(db);res.writeHead(302,{Location:'/manage/'+e.id});return res.end();}
 const buy=p.match(/^\/events\/([^/]+)\/buy$/);if(buy&&method==='POST'){if(!u||u.role!=='participant')return html(res,'Entre como participante para comprar',401);const b=await parseBody(req);if(!/^\d{16}$/.test(b.cardNumber))return html(res,'Cartão inválido',422);const db=read(),e=db.events.find(x=>x.id===buy[1]&&x.published&&!x.cancelled);if(!e)return html(res,'Evento indisponível',404);if(!available(db,e))return html(res,'Ingressos esgotados',409);ticketCreate(db,e,u.email,u.id,b.cardNumber);res.writeHead(302,{Location:'/tickets'});return res.end();}
 const check=p.match(/^\/events\/([^/]+)\/checkin$/);if(check&&method==='POST'){if(u?.role!=='organizer')return html(res,'Acesso não autorizado',403);const b=await parseBody(req),db=read(),e=db.events.find(x=>x.id===check[1]&&x.ownerId===u.id);if(!e)return html(res,'Evento não encontrado',404);const t=db.tickets.find(x=>x.code===b.code&&x.eventId===e.id);let msg=!t?'Ingresso inválido para este evento':e.cancelled?'Evento cancelado':t.status!=='confirmed'?'Ingresso não confirmado':t.checkedIn?'Ingresso já utilizado':'Entrada liberada';if(t&&msg==='Entrada liberada'){t.checkedIn=true;write(db);}res.writeHead(302,{Location:'/manage/'+e.id+'?checkin='+encodeURIComponent(msg)});return res.end();}
 html(res,'Não encontrado',404);
}
const server=http.createServer((req,res)=>handle(req,res).catch(err=>{console.error(err);if(!res.headersSent)send(res,500,{error:'internal_error'});else res.end();}));
server.listen(PORT,'0.0.0.0',()=>console.log(`Catraca em http://localhost:${PORT}`));
process.on('SIGINT',()=>server.close(()=>process.exit(0)));
