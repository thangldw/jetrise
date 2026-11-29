import test from 'node:test';import assert from 'node:assert/strict';
import {ACHIEVEMENTS,unlockedAchievements} from '../src/achievements.js';
test('achievements derive from state and tolerate missing stats',()=>{
 const g={openedRoutes:[1,2,3,4,5],fleet:[1,2,3,4,5],tycoon:{history:[{profit:2e6}]},gameplay:{stats:{operatingDays:7,pax:12000,contracts:1,recovered:0,hubs:['HAN']}}};
 const ids=unlockedAchievements(g);
 for(const id of ['first-route','first-day','first-week','pax-10k','day-1m','fleet-5','routes-5','contract-1'])assert(ids.includes(id),id);
 for(const id of ['pax-1m','fleet-10','routes-15','rescue-1','hub-2'])assert(!ids.includes(id),id);
 assert.deepEqual(unlockedAchievements({openedRoutes:[],fleet:[],tycoon:{history:[]}}),[]);
 assert.equal(new Set(ACHIEVEMENTS.map(a=>a.id)).size,ACHIEVEMENTS.length);
});
import {createGame,transition,restoreGame} from '../src/game.js';
test('achievements and best tier are stored in the save and survive restore',()=>{
 const act=(s,a)=>{const r=transition(s,a);assert(!r.error,r.error);return r.game;};
 let s=act(createGame(),{type:'setup',name:'Badge Air',logo:'wing',color:'#123abc',origin:'HAN',models:['B38M','B738']});s=act(s,{type:'founding-next'});
 s=act(s,{type:'unlock',route:3});assert(s.gameplay.achievements.includes('first-route'));assert.equal(s.gameplay.tierBest,0);
 const back=restoreGame(JSON.stringify(s));assert.deepEqual(back.gameplay.achievements,s.gameplay.achievements);
 assert.throws(()=>restoreGame(JSON.stringify({...s,gameplay:{...s.gameplay,achievements:['nope']}})));
});
import {chapterStatus,CHAPTERS} from '../src/chapters.js';
import {typesFor} from '../src/game.js';
import {TIERS} from '../src/valuation.js';
test('every tier has a chapter whose goals are known achievements',()=>{
 assert.equal(CHAPTERS.length,TIERS.length);for(const c of CHAPTERS)for(const id of c.goals)assert(ACHIEVEMENTS.some(a=>a.id===id),id);
 const s=createGame(),c=chapterStatus(s,typesFor(s));assert.equal(c.number,1);assert(c.goals.some(g=>g.tier));
});
