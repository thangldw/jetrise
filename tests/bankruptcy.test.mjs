import test from 'node:test';import assert from 'node:assert/strict';
import {createGame,transition,restoreGame,insolvent} from '../src/game.js';
const act=(s,a)=>{const r=transition(s,a);assert(!r.error,r.error);return r.game;};
function founding(){let s=act(createGame(),{type:'setup',name:'Broke Air',logo:'wing',color:'#123abc',origin:'HAN',models:['B38M','B738']});s=act(s,{type:'founding-next'});for(const route of [3,0])s=act(s,{type:'unlock',route});return act(s,{type:'founding-finish'});}
test('an airline with no flights that cannot pay fixed costs is insolvent and may restructure once',()=>{
 let s=founding();assert(!insolvent(s));
 assert(transition(s,{type:'restructure'}).error,'healthy airline cannot restructure');
 s={...s,cash:0};assert(insolvent(s));
 s=act(s,{type:'restructure'});assert(s.cash>0);assert.equal(s.gameplay.restructured,true);assert(!insolvent(s));
 assert.equal(restoreGame(JSON.stringify(s)).gameplay.restructured,true);
 s={...s,cash:0};assert(insolvent(s));assert(transition(s,{type:'restructure'}).error,'only once');
});
import {modelLock,requiredTier} from '../src/valuation.js';
import {typesFor} from '../src/game.js';
test('new careers unlock larger aircraft by tier; legacy careers are not gated',()=>{
 const s=founding(),types=typesFor(s),big=Object.entries(types).find(([,t])=>t.seats>350);
 assert.equal(s.gameplay.unlocks,true);assert(modelLock(s,big[1],types));
 assert(transition(s,{type:'lease',model:big[0]}).error);
 const legacy={...s,gameplay:{...s.gameplay,unlocks:undefined}};assert.equal(modelLock(legacy,big[1],types),null);
 assert.equal(requiredTier({seats:180}).id,'startup');
});
