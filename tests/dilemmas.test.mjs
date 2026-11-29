import test from 'node:test';import assert from 'node:assert/strict';
import {createGame,transition,restoreGame} from '../src/game.js';
import {dilemmaFor} from '../src/dilemmas.js';
test('dilemmas are deterministic, applied once per day and survive restore',()=>{
 let s=createGame();s.airline={...s.airline,name:'Test Air'};
 let found=null;for(let day=3;day<60&&!found;day++){const g={...s,day};if(dilemmaFor(g))found=day;}
 assert(found,'a dilemma appears within 60 days');
 s={...s,day:found};const d=dilemmaFor(s),opt=d.options[0];
 const r=transition(s,{type:'dilemma',id:d.id,option:opt.key});assert(!r.error,r.error);
 assert.equal(r.game.cash,s.cash+opt.amount);assert.equal(dilemmaFor(r.game),null);
 assert(transition(r.game,{type:'dilemma',id:d.id,option:opt.key}).error);
 assert.equal(restoreGame(JSON.stringify(r.game)).gameplay.choices.length,1);
});
