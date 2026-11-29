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
