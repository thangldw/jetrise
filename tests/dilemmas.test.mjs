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
import {applyDilemma,choiceBoost,DILEMMAS} from '../src/dilemmas.js';
import {demandEventFactor} from '../src/gameplay.js';
test('a demand choice changes demand only while it runs and survives restore',()=>{
 let s=createGame();s.airline={...s.airline,name:'Boost Air'};
 let day=null;for(let d=3;d<400&&!day;d++){const x=dilemmaFor({...s,day:d});if(x?.options.some(o=>o.boost))day=d;}
 assert(day,'a demand dilemma appears');s={...s,day};const d=dilemmaFor(s),o=d.options.find(x=>x.boost);
 const before=demandEventFactor(s,day);const r=transition(s,{type:'dilemma',id:d.id,option:o.key});assert(!r.error,r.error);
 const g=r.game;assert.equal(choiceBoost(g.gameplay,day),o.boost.factor);assert.equal(choiceBoost(g.gameplay,day+o.boost.days),1);
 assert(Math.abs(demandEventFactor(g,day)/before-o.boost.factor)<1e-9);
 assert.equal(restoreGame(JSON.stringify(g)).gameplay.boost.factor,o.boost.factor);
 assert(DILEMMAS.length>=7&&applyDilemma);
});
