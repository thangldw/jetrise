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
