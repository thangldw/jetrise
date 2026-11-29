import {useEffect,useState} from 'react';
// The coastline data is ~500 KB, so it is loaded on demand and shared; maps draw sea first and land a moment later.
let cache=null,pending=null;
export function useWorldLand(){
 const[land,setLand]=useState(cache||[]);
 useEffect(()=>{if(cache){setLand(cache);return;}let live=true;pending??=import('./data/world-land.js').then(m=>(cache=m.WORLD_LAND));pending.then(v=>{if(live)setLand(v);}).catch(()=>{pending=null;});return()=>{live=false;};},[]);
 return land;
}
