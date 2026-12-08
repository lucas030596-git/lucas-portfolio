import { readFile, writeFile, rename } from 'node:fs/promises';
import { webcrypto, randomBytes } from 'node:crypto';
import { resolve, dirname, join } from 'node:path';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import assert from 'node:assert/strict';
const { subtle } = webcrypto;
const bytes = s => Buffer.from(s, 'base64');
const encode = b => Buffer.from(b).toString('base64');
const derive = async (password, cfg) => {
  const material = await subtle.importKey('raw', Buffer.from(password), 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey({name:'PBKDF2', salt:bytes(cfg.salt), iterations:cfg.iterations, hash:'SHA-256'}, material, {name:'AES-GCM', length:256}, false, ['encrypt','decrypt']);
};
async function decrypt(key, entry) {
  return JSON.parse(Buffer.from(await subtle.decrypt({name:'AES-GCM',iv:bytes(entry.iv)},key,bytes(entry.cipher))).toString('utf8'));
}
async function encrypt(key, draft) {
  const iv = randomBytes(12);
  return {iv:encode(iv),cipher:encode(await subtle.encrypt({name:'AES-GCM',iv},key,Buffer.from(JSON.stringify(draft))))};
}
function validate(draft) {
  const required = ['title','responsibilities','product','platforms'];
  const fields = [...required,...['eyebrow','period','status'].filter(k=>draft[k]!==undefined)];
  function check(c) {
    for (const f of fields) assert(typeof c[f]==='string' && c[f].trim(), 'Missing localized field: '+f);
    assert(Array.isArray(c.intro)&&c.intro.length&&c.intro.every(x=>typeof x==='string'&&x.trim()),'Missing intro');
    assert(Array.isArray(c.sections)&&c.sections.length===draft.sections.length,'Section count mismatch');
    for(let i=0;i<c.sections.length;i++){
      const s=c.sections[i], base=draft.sections[i];
      for(const f of ['label','heading','html','note'].filter(f=>f==='label'||base[f]!==undefined)) assert(typeof s[f]==='string'&&s[f].trim(),'Missing section text: '+f);
      for(const f of ['steps','stats']) if(base[f]) assert(Array.isArray(s[f])&&s[f].length===base[f].length&&s[f].every(row=>Array.isArray(row)&&row.length===2&&row.every(v=>typeof v==='string'&&v.trim())),'Missing localized '+f);
      for(const f of ['image','gallery','evidence','phones','video']) assert(!s[f],'Media not supported by this text-only script; never upload plaintext media');
    }
    if(draft.overview) assert(Array.isArray(c.overview)&&c.overview.length===draft.overview.length&&c.overview.every((row,i)=>Array.isArray(row)&&typeof row[0]==='string'&&row[1]===draft.overview[i][1]&&Number.isInteger(row[1])&&row[1]>=0&&row[1]<draft.sections.length),'Overview mismatch');
  }
  assert(Array.isArray(draft.sections)&&draft.sections.length,'Missing sections');
  check(draft);
  for(const locale of ['es','pt']) { assert(draft.translations?.[locale],'Missing '+locale); check(draft.translations[locale]); }
  // Disallow external image embeds and executable markup in authored HTML.
  function scan(value){ if(typeof value==='string') assert(!/<\s*(?:img|picture|source|svg|iframe|video|audio|script|object|embed|link|style)\b|\bon\w+\s*=|javascript\s*:/i.test(value),'Unsupported HTML or media'); else if(value&&typeof value==='object') Object.values(value).forEach(scan); }
  scan(draft);
}
async function hiddenPassword(){
  if(!process.stdin.isTTY||!process.stdout.isTTY) throw Error('Run in an interactive local terminal.');
  process.stdout.write('Existing portfolio password: ');
  const muted=new Writable({write(_chunk,_encoding,cb){cb();}});
  const rl=createInterface({input:process.stdin,output:muted,terminal:true});
  try { return await new Promise((ok,no)=>{rl.once('SIGINT',()=>no(Error('Cancelled')));rl.once('close',()=>no(Error('Cancelled')));rl.question('',ok);}); }
  finally {rl.close();process.stdout.write('\n');}
}
async function selfTest(){
  const cfg={salt:encode(randomBytes(16)),iterations:210000};
  const sample={title:'Synthetic',responsibilities:'Designer',product:'Test',platforms:'Mobile',intro:['Test'],sections:[{label:'Test',heading:'Test',html:'<p>Test</p>'}]};
  const draft={...sample,translations:{es:structuredClone(sample),pt:structuredClone(sample)}};
  validate(draft);
  assert.throws(()=>validate({...draft,translations:{es:sample}}));
  assert.throws(()=>validate({...draft,sections:[{...sample.sections[0],image:'private.png'}]}));
  const key=await derive('synthetic-test-only',cfg);
  const entry=await encrypt(key,draft);
  assert.deepEqual(await decrypt(key,entry),draft);
  assert.notEqual((await encrypt(key,draft)).iv,entry.iv);
  await assert.rejects(decrypt(await derive('wrong-test-only',cfg),entry));
  console.log('PASS: three locales, media rejection, round trip, unique IV, incorrect password rejection.');
}
async function main(){
  const [id,draftPath,...extra]=process.argv.slice(2);
  if(id==='--self-test'&&!draftPath)return selfTest();
  if(!id||!draftPath||extra.length||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))throw Error('Usage: node scripts/encrypt-case.mjs CASE_ID PATH_TO_PRIVATE_JSON');
  const file=resolve('content.js');
  const original=await readFile(file,'utf8');
  const match=original.match(/^\s*window\.PORTFOLIO\s*=\s*([\s\S]*?);?\s*$/);
  if(!match)throw Error('Unsupported content.js format');
  const data=JSON.parse(match[1]);
  const cfg=data.encrypted;
  assert(cfg&&cfg.iterations===210000&&bytes(cfg.salt).length===16,'Unexpected encryption configuration');
  assert(!Object.hasOwn(cfg.cases,id),'Case ID already exists; refusing overwrite');
  const draft=JSON.parse(await readFile(resolve(draftPath),'utf8'));
  validate(draft);
  let password=await hiddenPassword();
  const key=await derive(password,cfg);password='';
  const entries=Object.values(cfg.cases);
  assert(entries.length,'No existing case to verify the password against');
  try{await decrypt(key,entries[0]);}catch{throw Error('Incorrect portfolio password; no files changed');}
  const entry=await encrypt(key,draft);
  assert.deepEqual(await decrypt(key,entry),draft);
  cfg.cases[id]=entry;
  const output='window.PORTFOLIO='+JSON.stringify(data)+';\n';
  assert.equal(await readFile(file,'utf8'),original,'content.js changed during execution; retry');
  const temp=join(dirname(file),'.content-encrypted-'+randomBytes(8).toString('hex')+'.tmp');
  await writeFile(temp,output,{flag:'wx',mode:0o600});
  await rename(temp,file);
  console.log('Encrypted case added to content.js. Public card, route and deployment are separate steps. No plaintext written.');
}
main().catch(e=>{console.error('Stopped:',e.message);process.exitCode=1;});
