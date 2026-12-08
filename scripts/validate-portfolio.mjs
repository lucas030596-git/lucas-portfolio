import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const data=JSON.parse((await readFile('content.js','utf8')).trim().replace(/^window\.PORTFOLIO\s*=\s*/, '').replace(/;$/, ''));
const cfg=data.encrypted;
const valid64=s=>typeof s==='string'&&/^[A-Za-z0-9+/]+={0,2}$/.test(s)&&Buffer.from(s,'base64').toString('base64')===s;
assert(cfg.iterations===210000&&valid64(cfg.salt)&&Buffer.from(cfg.salt,'base64').length===16,'Invalid encryption parameters');
const legacy={'goodrec':'mobile-onboarding','qos':'network-monitoring','b2b-plans':'plan-selection','bulk-assignment':'bulk-workflows','accessibility-and-privacy':'accessibility-and-privacy'};
const reserved=new Set(['home','projects','about','contact','privacy',...Object.keys(legacy),...Object.values(legacy)]);
const ids=new Set(),ivs=new Set();
for(const [id,entry] of Object.entries(cfg.cases)){
 assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id),'Invalid case ID');
 assert(Object.keys(entry).length===2&&valid64(entry.iv)&&valid64(entry.cipher),'Unexpected encrypted record');
 assert(Buffer.from(entry.iv,'base64').length===12&&Buffer.from(entry.cipher,'base64').length>16,'Invalid ciphertext');
 assert(!ivs.has(entry.iv),'Duplicate IV');ivs.add(entry.iv);ids.add(id);
}
for(const id of Object.keys(legacy))assert(ids.has(id),'Missing legacy case: '+id);
for(const [id,entry] of Object.entries(data.openCases??{})){
 assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)&&!reserved.has(id)&&!ids.has(id),'Invalid public case ID');
 assert(entry.title&&entry.sections?.length,'Missing public case content');
 for(const lang of ['es','pt']){
  const localized=entry.translations?.[lang];
  assert(localized?.title&&localized.sections?.length===entry.sections.length,'Missing or incomplete public case translation');
 }
 ids.add(id);
}
for(const [id,p] of Object.entries(data.publicCases??{})){
 assert(!reserved.has(id)&&ids.has(id),'Invalid extra project');
 assert(typeof p.slug==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug)&&!reserved.has(p.slug),'Duplicate or invalid slug');
 reserved.add(id);reserved.add(p.slug);
 assert(Object.keys(p).every(k=>['slug','title','category','kind','translations'].includes(k)),'Unexpected metadata');
 const safe=v=>typeof v==='string'&&v.trim()&&v.length<=100&&!/[<>&"']/.test(v);
 assert(safe(p.title)&&safe(p.category)&&['onboarding','monitoring','plans','accessibility','bulk'].includes(p.kind),'Invalid card');
 for(const lang of ['es','pt'])assert(safe(p.translations?.[lang]?.title)&&safe(p.translations?.[lang]?.category),'Missing translation');
}
for(const id of ids)assert(Object.hasOwn(legacy,id)||Object.hasOwn(data.publicCases??{},id),'Encrypted case missing public card');
assert(Object.keys(data).every(k=>['images','encrypted','publicCases','openCases'].includes(k)),'Unexpected plaintext root field');
for(const name of Object.values(data.images))assert(typeof name==='string'&&!name.includes('..'),'Invalid image reference');
console.log('PASS: encrypted record structure, unique IVs, legacy cases, routes and public metadata translations. Private translations require local password-based verification.');
