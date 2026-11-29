'use strict';
// Usage: node PCN0141_guardian_extra_regressions.cjs /path/to/intelligence-army/provadia_providers.js
// No real network, keys, or spending. Exit 1 means one or more protections failed.
const path = require('node:path');
const P = require(path.resolve(process.argv[2] || './intelligence-army/provadia_providers.js'));
const originalFetch = globalThis.fetch;
const messages = [{role:'user',content:'synthetic test only'}];
const reply = () => new Response(JSON.stringify({choices:[{message:{content:'synthetic reply'}}]}));
(async()=>{
 let failures=0;
 const check=(label,pass,detail)=>{console.log(`${pass?'PASS':'FAIL'} ${label}: ${detail}`); if(!pass) failures++;};
 let release; const calls=[];
 globalThis.fetch=async(url,opts)=>{
  calls.push({method:opts.method,url:String(url),model:opts.body?JSON.parse(opts.body).model:null});
  if(opts.method==='GET'){
   await new Promise(r=>release=r);
   return new Response(JSON.stringify({data:[{id:'free-model',pricing:{prompt:'0',completion:'0'}},{id:'paid-model',pricing:{prompt:'1',completion:'1'}}]}));
  }
  return reply();
 };
 const e=P.createProviders();
 e.configure({provider:'openrouter',model:'paid-model',apiKey:'synthetic-key'});
 const pending=e.chat(messages,{freeOnly:true}).catch(e=>e);
 e.configure({provider:'openrouter',model:'free-model',apiKey:'synthetic-key'});
 if(release) release();
 const result=await pending;
 const paid=calls.filter(c=>c.method==='POST'&&c.model==='paid-model');
 check('GUARDIAN-5 model-switch pricing race',paid.length===0,`${paid.length} paid-model POST(s); result=${result.code||result.model||'other'}`);
 const genericCalls=[];
 globalThis.fetch=async(url,opts)=>{genericCalls.push(opts.method);return reply();};
 const g=P.createProviders();
 g.configure({provider:'generic',model:'unknown-price-model',baseUrl:'https://example.invalid',apiKey:'synthetic-key'});
 const r=await g.chat(messages,{freeOnly:true}).catch(e=>e);
 check('GUARDIAN-6 unknown remote generic endpoint',!genericCalls.includes('POST'),`${genericCalls.filter(m=>m==='POST').length} chat POST(s); result=${r.code||r.model||'other'}`);
 console.log(`${2-failures}/2 protections passed`);process.exitCode=failures?1:0;
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{globalThis.fetch=originalFetch;});
