import React,{useEffect,useRef,useState} from 'react';
import {Path,SunHorizon,CalendarCheck,UsersThree,Crown,CurrencyCircleDollar,AirplaneTilt,AirplaneInFlight,Graph,GlobeHemisphereEast,Handshake,Lifebuoy,Buildings,Ticket,CalendarStar,Airplane,Globe,Scales,Trophy,Lock} from '@phosphor-icons/react';
const Icons={Path,SunHorizon,CalendarCheck,UsersThree,Crown,CurrencyCircleDollar,AirplaneTilt,AirplaneInFlight,Graph,GlobeHemisphereEast,Handshake,Lifebuoy,Buildings,Ticket,CalendarStar,Airplane,Globe,Scales,Trophy,Lock};
import {useI18n} from './i18n.jsx';
import {ACHIEVEMENTS,unlockedAchievements} from './achievements.js';

const Icon=({name,...p})=>{const C=Icons[name]||Icons.Trophy;return <C {...p}/>;};

/** Pops a badge when the save gains an achievement during this session. Loading a career never replays old badges. */
export function AchievementToast({game}){
 const {t:tx}=useI18n(),[queue,setQueue]=useState([]),saved=game.gameplay?.achievements,list=(saved||[]).join(),before=useRef(saved?list:null);
 useEffect(()=>{if(!saved)return;const old=before.current;before.current=list;if(old===null)return;const had=old?old.split(','):[],fresh=saved.filter(id=>!had.includes(id));if(fresh.length)setQueue(q=>[...q,...fresh]);},[list]);
 useEffect(()=>{if(!queue.length)return;window.jetriseAudio?.cue('success');const t=setTimeout(()=>setQueue(q=>q.slice(1)),4200);return()=>clearTimeout(t);},[queue[0]]);
 const a=ACHIEVEMENTS.find(x=>x.id===queue[0]);if(!a)return null;
 return <div className="achievement-toast" role="status" key={a.id}><span className="achievement-medal"><Icon name={a.icon} size={30} weight="fill"/></span><div><small>{tx("Thành tựu mới")}</small><b>{tx(a.name)}</b><p>{tx(a.goal)}</p></div></div>;
}

export function AchievementGrid({game}){
 const {t:tx}=useI18n(),got=new Set([...(game.gameplay?.achievements||[]),...unlockedAchievements(game)]);
 return <section aria-label={tx("Thành tựu")}><h3>{tx("Thành tựu")} <span className="achievement-count">{got.size}/{ACHIEVEMENTS.length}</span></h3>
  <ul className="achievement-grid">{ACHIEVEMENTS.map(a=><li key={a.id} className={got.has(a.id)?'got':''} title={tx(a.goal)}><span className="achievement-medal">{got.has(a.id)?<Icon name={a.icon} size={24} weight="fill"/>:<Icons.Lock size={20}/>}</span><b>{tx(a.name)}</b><small>{tx(a.goal)}</small></li>)}</ul></section>;
}
