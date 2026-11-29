import React,{useEffect,useMemo,useRef} from 'react';
import {Play,BookOpen} from '@phosphor-icons/react';
import {useI18n,LanguageSelect} from './i18n.jsx';
import {SupportButton} from './Support.jsx';
import {useWorldLand} from './use-world-land.js';
import {JET_DEFS} from './GeoNetwork.jsx';
import {getAirport,airportList} from './network.js';
import {detectMarket,scenariosFor} from './scenarios.js';

// Title card over a map centred on the player's home: the career's hub, or for a new player the main hub of the
// market detected from timezone and language (no network lookup). A few routes fan out from it; one jet crosses.
const W=150,H=90,COLORS=['#1677FF','#7C5CFF','#00B894','#FF9F1C'],xy=a=>({x:(a.lon+180)/360*1000,y:(90-a.lat)/180*500});
export function TitleScreen({game,onStart,onGuide}){
 const WORLD_LAND=useWorldLand();
 const {t:tx}=useI18n(),start=useRef(null),fresh=!game.setupComplete||(game.founding&&game.founding.stage!=='done');
 useEffect(()=>{start.current?.focus();},[]);
 const {hub,spokes,view}=useMemo(()=>{
  const home=getAirport(game,game.setupComplete?game.airline.origin:scenariosFor(detectMarket())[0]?.origin)||getAirport(game,'HAN'),hub=xy(home);
  const x0=Math.max(0,Math.min(1000-W,hub.x-W/2)),y0=Math.max(0,Math.min(500-H,hub.y-H/2));
  const near=airportList(game).filter(a=>a.major&&a.iata!==home.iata).map(a=>({...xy(a),iata:a.iata})).map(p=>({...p,d:Math.hypot(p.x-hub.x,p.y-hub.y)})).filter(p=>p.d>7&&p.d<60).sort((a,b)=>a.d-b.d);
  // Spread the spokes around the compass instead of taking four neighbours in one direction.
  const spokes=[];for(const p of near){const ang=Math.atan2(p.y-hub.y,p.x-hub.x);if(spokes.every(q=>Math.abs(Math.atan2(Math.sin(ang-q.ang),Math.cos(ang-q.ang)))>.9))spokes.push({...p,ang});if(spokes.length===4)break;}
  return {hub:{...hub,iata:home.iata},spokes,view:{x0,y0}};
 },[game.setupComplete,game.airline?.origin]);
 const arc=p=>{const mx=(hub.x+p.x)/2-(p.y-hub.y)*.18,my=(hub.y+p.y)/2+(p.x-hub.x)*.18;return `M${hub.x} ${hub.y}Q${mx} ${my} ${p.x} ${p.y}`;};
 return <div className="title-screen">
  <svg className="title-map" viewBox={`${view.x0} ${view.y0} ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
   <rect x="0" y="0" width="1000" height="500" fill="#DCE9FB"/>
   <g className="title-land">{WORLD_LAND.map((d,i)=><path key={i} d={d} fill="#FCFDFF" stroke="#C9D6EA" strokeWidth=".12"/>)}</g>
   {spokes.map((p,i)=><g key={p.iata}><path d={arc(p)} fill="none" stroke={COLORS[i]} strokeWidth=".55" strokeLinecap="round" opacity=".9"/><circle cx={p.x} cy={p.y} r="1.1" fill="#fff" stroke={COLORS[i]} strokeWidth=".55"/><text x={p.x+1.8} y={p.y+.8} fontSize="2.1" fontWeight="700" fill="#0F172A" stroke="#fff" strokeWidth=".5" paintOrder="stroke">{p.iata}</text></g>)}
   <circle cx={hub.x} cy={hub.y} r="2.6" fill="#0F172A" opacity=".14"/><circle cx={hub.x} cy={hub.y} r="1.7" fill="#0F172A"/><circle cx={hub.x} cy={hub.y} r=".6" fill="#fff"/>
   <text x={hub.x+2.6} y={hub.y-1.6} fontSize="2.8" fontWeight="800" fill="#0F172A" stroke="#fff" strokeWidth=".6" paintOrder="stroke">{hub.iata}</text>
  </svg>
  <svg width="0" height="0" style={{position:'absolute'}} aria-hidden="true"><defs>{JET_DEFS}</defs></svg>
  <svg className="title-jet" viewBox="0 0 100 100" aria-hidden="true"><use href="#jr-jet-top"/></svg>
  <div className="title-card">
   <h1>Jet<span>Rise</span></h1><p>{tx("Xây hãng bay của bạn, từ 2 máy bay đến toàn cầu.")}</p>
   <div className="title-actions"><button ref={start} className="button primary title-play" onClick={onStart}><Play size={22} weight="fill"/>{fresh?tx("Lập hãng mới"):tx("Tiếp tục {0}",{0:game.airline?.name||''})}</button>{!fresh&&<button className="button" onClick={onGuide}><BookOpen size={20}/>{tx("Cách chơi")}</button>}</div>
   <div className="title-lang"><LanguageSelect/><SupportButton/></div>
  </div>
 </div>;
}
