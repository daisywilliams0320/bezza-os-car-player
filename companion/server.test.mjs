import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createCompanion} from './server.mjs';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const until=async(fn)=>{for(let i=0;i<80;i++){if(await fn())return;await wait(25)}throw Error('Timed out waiting for fixture')};
test('loopback-only launch/stop, TLS evidence, manual confirmation, and denied requests',async()=>{
 const root=mkdtempSync(join(tmpdir(),'bezza-v42-test-'));const dist=join(root,'dist');mkdirSync(dist);writeFileSync(join(dist,'index.html'),'<h1>Fixture</h1>');
 const fake=join(root,'fake-dhu');writeFileSync(fake,`#!/usr/bin/env node
if(process.argv.slice(2).join(' ')!=='--adb=5999')process.exit(2);
process.stdin.resume();
process.stdin.on('end',()=>process.exit(3));
console.log('[I]: connected.');
setTimeout(()=>{console.log('ssl state=SSL negotiation finished successfully 1');console.log('Verify returned: ok')},150);
setInterval(()=>{},1000);
`,{mode:0o700});
 const c=createCompanion({dist,executable:fake,listenPort:0});
 try{
  const port=await c.listen(),base='http://127.0.0.1:'+port;assert.equal(c.server.address().address,'127.0.0.1');
  const get=()=>fetch(base+'/api/v42/status').then(r=>r.json());const init=await get();assert.equal(init.phase,'idle');assert.equal(init.tls,false);assert(init.executableReady);assert.equal(init.resolution,'DHU default (device negotiated)');assert.match(init.token,/^[a-f0-9]{64}$/);
  const page=await fetch(base+'/');assert.equal(page.status,200);assert.equal(page.headers.get('referrer-policy'),'strict-origin-when-cross-origin');
  assert.equal((await fetch(base+'/api/v42/status',{headers:{Origin:'https://evil.example'}})).status,403);
  assert.equal((await fetch(base+'/api/v42/status',{headers:{'Sec-Fetch-Site':'cross-site'}})).status,403);
  assert.equal((await fetch(base+'/api/v42/launch',{method:'POST'})).status,403);
  const post=(act,headers={},body)=>fetch(base+'/api/v42/'+act,{method:'POST',headers:{Origin:base,'X-Bezza-Token':init.token,...headers},body});
  assert.equal((await post('launch',{Origin:'https://evil.example'})).status,403);
  assert.equal((await post('launch',{'X-Bezza-Token':'bad'})).status,403);
  assert.equal((await post('launch',{},'untrusted command')).status,400);
  assert.equal((await post('arbitrary-execution')).status,404);
  assert.equal((await post('confirm')).status,409);
  assert.equal((await post('launch')).status,202);
  assert.equal((await post('launch')).status,409);
  await until(async()=> (await get()).tls);
  const auth=await get();assert.equal(auth.phase,'authenticated');assert.equal(auth.manuallyConfirmed,false);
  assert.equal((await post('confirm')).status,200);assert.equal((await get()).manuallyConfirmed,true);
  assert.equal((await post('stop')).status,202);
  await until(async()=> (await get()).phase==='idle');
  assert.equal((await get()).tls,false);assert.equal((await get()).manuallyConfirmed,false);
 }finally{await c.close();rmSync(root,{recursive:true,force:true})}
});
test('missing binary and failed handshake are not reported as projection',async()=>{
 const root=mkdtempSync(join(tmpdir(),'bezza-error-test-'));const dist=join(root,'dist');mkdirSync(dist);writeFileSync(join(dist,'index.html'),'fixture');
 const fake=join(root,'fake-dhu');const c=createCompanion({dist,executable:fake,listenPort:0});
 try{
  const port=await c.listen(),base='http://127.0.0.1:'+port;
  const get=()=>fetch(base+'/api/v42/status').then(r=>r.json());const token=(await get()).token;
  const post=()=>fetch(base+'/api/v42/launch',{method:'POST',headers:{Origin:base,'X-Bezza-Token':token}});
  assert.equal((await post()).status,503);
  writeFileSync(fake,'#!/bin/sh\nprintf "[I]: connected.\\n[E]: Failed to read from transport - disconnect. Exiting...\\n"\nexit 1\n',{mode:0o700});
  assert.equal((await post()).status,202);await until(async()=> (await get()).phase==='error');
  const st=await get();assert.equal(st.tls,false);assert.equal(st.manuallyConfirmed,false);
 }finally{await c.close();rmSync(root,{recursive:true,force:true})}
});
