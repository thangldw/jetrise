import React,{useEffect,useState} from 'react';
import {Path,SunHorizon,CalendarCheck,UsersThree,Crown,CurrencyCircleDollar,AirplaneTilt,AirplaneInFlight,Graph,GlobeHemisphereEast,Handshake,Lifebuoy,Buildings,Trophy,Lock} from '@phosphor-icons/react';
const Icons={Path,SunHorizon,CalendarCheck,UsersThree,Crown,CurrencyCircleDollar,AirplaneTilt,AirplaneInFlight,Graph,GlobeHemisphereEast,Handshake,Lifebuoy,Buildings,Trophy,Lock};
import {useI18n} from './i18n.jsx';
import {ACHIEVEMENTS,unlockedAchievements} from './achievements.js';

const KEY='jetrise-achievements-seen';
const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY));return Array.isArray(v)?v:null;}catch{return null;}};
const write=ids=>{try{localStorage.setItem(KEY,JSON.stringify(ids));}catch{}};
const Icon=({name,...p})=>{const C=Icons[name]||Icons.Trophy;return <C {...p}/>;};

/** Pops a badge for each newly unlocked achievement. The first visit only records what is already unlocked. */
export function AchievementToast({game}){
 const {t:tx}=useI18n(),[queue,setQueue]=useState([]),unlocked=unlockedAchievements(game).join();
 useEffect(()=>{const ids=unlocked?unlocked.split(','):[],seen=read();if(!seen){write(ids);return;}const fresh=ids.filter(id=>!seen.includes(id));if(fresh.length){write([...seen,...fresh]);setQueue(q=>[...q,...fresh]);}},[unlocked]);
 useEffect(()=>{if(!queue.length)return;window.jetriseAudio?.cue('success');const t=setTimeout(()=>setQueue(q=>q.slice(1)),4200);return()=>clearTimeout(t);},[queue[0]]);
 const a=ACHIEVEMENTS.find(x=>x.id===queue[0]);if(!a)return null;
 return <div className="achievement-toast" role="status" key={a.id}><span className="achievement-medal"><Icon name={a.icon} size={30} weight="fill"/></span><div><small>{tx("Thành tựu mới")}</small><b>{tx(a.name)}</b><p>{tx(a.goal)}</p></div></div>;
}

export function AchievementGrid({game}){
 const {t:tx}=useI18n(),got=new Set(unlockedAchievements(game));
 return <section aria-label={tx("Thành tựu")}><h3>{tx("Thành tựu")} <span className="achievement-count">{got.size}/{ACHIEVEMENTS.length}</span></h3>
  <ul className="achievement-grid">{ACHIEVEMENTS.map(a=><li key={a.id} className={got.has(a.id)?'got':''} title={tx(a.goal)}><span className="achievement-medal">{got.has(a.id)?<Icon name={a.icon} size={24} weight="fill"/>:<Icons.Lock size={20}/>}</span><b>{tx(a.name)}</b><small>{tx(a.goal)}</small></li>)}</ul></section>;
}
