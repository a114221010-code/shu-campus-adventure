import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh,recoverSave,progressEvent,summary,hiddenUnlocked,exploration,quests } from '../src/core/progress.mjs';

test('read, visit and talk award once and preserve progress on reload',()=>{
 const s=fresh();
 for(const [type,id] of [['read','01'],['visited','01'],['talked','gate-guide']]){
  assert.equal(progressEvent(s,type,id),true);
  assert.equal(progressEvent(s,type,id),false);
 }
 assert.equal(exploration(s,'01').complete,true);
 progressEvent(s,'start','gate');assert.equal(progressEvent(s,'abandon','gate'),true);
 assert.equal(exploration(s,'01').complete,true);
 const restored=recoverSave(JSON.stringify(s));
 assert.deepEqual(summary(restored),summary(s));
 assert.equal(progressEvent(restored,'read','01'),false);
});
test('side quests can finish out of order and only three distinct claims unlock hidden',()=>{
 const s=fresh();
 assert.equal(progressEvent(s,'start','hidden'),false);
 for(const q of quests.slice(0,3).reverse()){
  progressEvent(s,'start',q.id);
  assert.equal(progressEvent(s,'claim',q.id),false);
  progressEvent(s,'read',q.place);progressEvent(s,'visited',q.place);progressEvent(s,'talked',q.guide);
  assert.equal(progressEvent(s,'claim',q.id),true);
  assert.equal(progressEvent(s,'claim',q.id),false);
  assert.equal(hiddenUnlocked(s),s.finished.length===3);
 }
 assert.equal(progressEvent(s,'start','hidden'),true);
 assert.equal(progressEvent(s,'quiz','hidden'),true);
 assert.equal(progressEvent(s,'quiz','hidden'),false);
 progressEvent(s,'visited','14');
 assert.equal(progressEvent(s,'claim','hidden'),true);
 assert.equal(summary(s).badges.filter(([,met])=>met).length,5);
 assert.ok(summary(s).level>1);
 const resumed=recoverSave(JSON.stringify(s));
 assert.deepEqual(summary(resumed),summary(s));
 assert.equal(progressEvent(resumed,'claim','hidden'),false);
});
test('save validation rejects unknown versions and drops invalid or duplicate IDs',()=>{
 assert.throws(()=>recoverSave('{'));
 assert.throws(()=>recoverSave('{"version":0}'));
 assert.deepEqual(recoverSave(null),fresh());
 const s=recoverSave('{"version":1,"read":["01","01","bogus"],"finished":["hidden"],"position":[1,2,"3"]}');
 assert.deepEqual(s.read,['01']);assert.deepEqual(s.finished,[]);assert.equal(s.position,null);
});
