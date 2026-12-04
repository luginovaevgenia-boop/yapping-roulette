import test from 'node:test';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { freshState, normalizeState, drawTopic, localDate, resultTopicId } from '../dist/state.js';
import { topics, categories, directions, topicsForDirection } from '../dist/topics.js';
test('three draws are unique and the fourth is blocked',()=>{const state={...freshState(),direction:'finance'};for(let i=0;i<3;i++){const topic=drawTopic(state,()=>0);assert.ok(topic);assert.ok(!state.drawn.includes(topic.id));state.drawn.push(topic.id);}assert.equal(drawTopic(state),null);});
test('any drawn topic can remain selected after later spins and reload',()=>{const state=freshState();state.drawn=[1,2,3];state.selected=1;assert.deepEqual(normalizeState(JSON.parse(JSON.stringify(state))),state);state.selected=3;assert.equal(normalizeState(state).selected,3);});
test('a new local calendar day resets topics and selection',()=>{assert.deepEqual(normalizeState({version:1,date:'2026-12-02',drawn:[1,2,3],selected:2},'2026-12-03'),freshState('2026-12-03'));assert.equal(localDate(new Date(2026,11,3,23,59)),'2026-12-03');});
test('malformed storage cannot render invalid topics or use more than three',()=>{assert.deepEqual(normalizeState(null),freshState());assert.deepEqual(normalizeState({version:1,date:localDate(),drawn:[1,1,'2',-1,2,3,4],selected:4}),{...freshState(),drawn:[1,2,3],selected:null});});
test('all topics have unique ids and valid categories',()=>{assert.equal(topics.length,514);assert.equal(new Set(topics.map(t=>t.id)).size,topics.length);for(const topic of topics){assert.ok(categories[topic.category]);assert.ok(topic.text.length>0);}});

test('new spin is revealed while an earlier selected topic stays selected',()=>{
 const state={...freshState(),drawn:[1,2],selected:1};
 assert.equal(resultTopicId(state,2),2);
 assert.equal(state.selected,1);
 assert.equal(resultTopicId(state,1),1);
 assert.equal(resultTopicId(state,999),1);
});

test('a direction is required and finance draws only money topics',()=>{
 const state=freshState();assert.equal(drawTopic(state),null);
 state.direction='finance';
 for (const random of [0,.25,.5,.75,.999]) assert.equal(drawTopic(state,()=>random).category,'finance');
});
test('changing direction keeps the shared daily budget and earlier choices',()=>{
 const state={...freshState(),direction:'finance'};
 const first=drawTopic(state,()=>0);state.drawn.push(first.id);state.selected=first.id;
 state.direction='travel';const second=drawTopic(state,()=>0);assert.equal(second.category,'travel');state.drawn.push(second.id);
 state.direction='astrology';state.drawn.push(drawTopic(state,()=>0).id);
 assert.equal(drawTopic(state),null);assert.equal(state.selected,first.id);
 assert.deepEqual(normalizeState(state),state);
});
test('all directions have at least three topics and old saved IDs stay valid',()=>{
 for(const direction of Object.keys(directions)) assert.ok(topicsForDirection(direction).length>=3);
 assert.equal(topics.find(topic=>topic.id===100).text,'Какую традицию я хочу придумать для своей семьи');
 assert.equal(normalizeState({...freshState(),drawn:[1,2],selected:1}).drawn.length,2);
 assert.equal(normalizeState({...freshState(),direction:'invalid'}).direction,null);
});

test('all 114 previously published topic IDs keep their original content',()=>{
 const legacy=topics.filter(topic=>topic.id<=114);
 assert.equal(legacy.length,114);
 assert.equal(createHash('sha256').update(JSON.stringify(legacy)).digest('hex'),'874c465e7b07f826b87d39839a3caa801ea91984bbebd2aab0bd552531ca4016');
});
test('each direction receives exactly 50 additional unique topics',()=>{
 const newTopics=topics.filter(topic=>topic.id>114);
 assert.equal(newTopics.length,400);
 for(const direction of Object.keys(directions)){
  const added=topicsForDirection(direction).filter(topic=>topic.id>114);
  assert.equal(added.length,50,direction);
 }
 const normalize=text=>text.toLocaleLowerCase('ru').replaceAll('ё','е').replace(/[^\p{L}\p{N}\s]/gu,'').trim();
 assert.equal(new Set(topics.map(topic=>normalize(topic.text))).size,topics.length);
});
