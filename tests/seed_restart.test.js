const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const http = require('node:http');
const { once } = require('node:events');

test('seed can run again after restart without duplicating the demo accounts', async t => {
  const dir=fs.mkdtempSync(path.join(__dirname,'.tmp-seed-'));
  const dataFile=path.join(dir,'data/db.json');
  const serverPath=path.resolve(__dirname,'../server.js');
  let child;
  const start=async()=>{
    const port=30000+Math.floor(Math.random()*10000);
    child=spawn(process.execPath,[serverPath],{env:{...process.env,PORT:String(port),CATRACA_DATA_FILE:dataFile},cwd:dir,stdio:'ignore'});
    const request=(method,route,form)=>new Promise((resolve,reject)=>{const body=form?new URLSearchParams(form).toString():'';const req=http.request({hostname:'127.0.0.1',port,path:route,method,headers:form?{'Content-Type':'application/x-www-form-urlencoded','Content-Length':Buffer.byteLength(body)}:{}},res=>{let text='';res.on('data',x=>text+=x);res.on('end',()=>resolve({status:res.statusCode,body:text,headers:res.headers}));});req.on('error',reject);req.end(body);});
    let ready=false;for(let i=0;i<50;i++){try{await request('GET','/');ready=true;break;}catch{await new Promise(r=>setTimeout(r,50));}}assert.ok(ready,'seeded server started');
    return request;
  };
  const stop=async()=>{if(child&&child.exitCode===null){const done=once(child,'exit');child.kill();await done;}child=null;};
  t.after(async()=>{await stop();fs.rmSync(dir,{recursive:true,force:true});});

  const first=await start();
  const db1=JSON.parse(fs.readFileSync(dataFile,'utf8'));
  assert.equal(db1.users.length,3);
  assert.equal(new Set(db1.users.map(x=>x.email)).size,3);
  assert.equal((await first('POST','/login',{email:'org-a@example.com',password:'organizador123'})).status,302);
  await stop();

  const second=await start();
  const db2=JSON.parse(fs.readFileSync(dataFile,'utf8'));
  assert.equal(db2.users.length,3,'re-running seed does not duplicate users');
  assert.equal(new Set(db2.users.map(x=>x.email)).size,3);
  assert.equal((await second('POST','/login',{email:'participante@example.com',password:'participante123'})).status,302,'seed credentials still work after restart');
});
