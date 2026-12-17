'use strict';
const {test}=require('node:test'),a=require('node:assert/strict');
const K=require('./engine.js'),vm=require('node:vm'),fs=require('node:fs'),ctx={window:{}};
vm.runInNewContext(fs.readFileSync(__dirname+'/course-data.js','utf-8'),ctx);
const inputs=JSON.parse(JSON.stringify(ctx.window.STUDY_COURSES));
const C=K.catalogue(inputs);
test('same concept identifiers power map, terms, quick and both question directions',()=>{
 for (const [id,c] of C) for(const q of c.questions.values()){
  a.equal(K.route(K.href(id,'bank',q.id),C).selected,q.id);
  for(const k of q.conceptIds){a.ok(c.linked.get(k).includes(q));for(const v of ['map','terms','quick'])a.equal(K.route(K.href(id,v,k),C).selected,k);}
 }
});
test('course enabling and local progress isolation are real independent keys',()=>{
 const M=new Map(),ls={getItem:k=>M.get(k),setItem:(k,v)=>M.set(k,v)};
 const [id1,id2]=[...C.keys()];
 a.equal(K.writeProgress(ls,id1,{checked:{shared:true},questions:{first:'correct'}}),true);
 a.equal(K.readProgress(ls,id1).questions.first,'correct');
 a.equal(K.readProgress(ls,id2).checked.shared,undefined);
 a.notEqual(K.storageKey(id1),K.storageKey(id2));
 const c=structuredClone(inputs[0]);c.modules=['quick'];const one=K.catalogue([c]);
 a.equal(K.route(K.href(c.id,'bank'),one).page,'overview');
 a.equal(K.route(K.href(c.id,'quick'),one).page,'quick');
});
test('validate scope claims, question types, and untrusted URL handling',()=>{
 const bad=structuredClone(inputs[0]);bad.concepts[0].examFocus=true;
 a.throws(()=>K.catalogue([bad]),/证据|来源/);
 a.equal(K.grade({type:'boolean',answer:false},false),true);
 a.equal(K.grade({type:'single',answer:1},0),false);
 a.equal(K.grade({type:'written',answer:'x'},'x'),null);
 a.equal(K.safeURL('javascript:alert(1)'), '');
 a.equal(K.safeURL('https://user:pass@example.com/'), '');
 a.equal(K.safeURL('https://example.com/'),'https://example.com/');
});
test('active tabs cannot overwrite other answer changes with their stale resume snapshots',()=>{
 const M=new Map(),ls={getItem:k=>M.get(k),setItem:(k,v)=>M.set(k,v)},id='course-a';
 const tabTwo=K.readProgress(ls,id);
 K.patchProgress(ls,id,{questions:{q1:'correct'}});
 const merged=K.patchProgress(ls,id,{resume:'#/course/course-a/bank',questions:{q2:'review'}},tabTwo);
 a.deepEqual(merged.questions,{q1:'correct',q2:'review'});
 K.patchProgress(ls,id,{checked:{c1:true}},tabTwo);
 a.equal(K.readProgress(ls,id).questions.q1,'correct');
 a.equal(K.readProgress(ls,id).resume,'#/course/course-a/bank');
});
