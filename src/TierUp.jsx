import React,{useEffect,useRef,useState} from 'react';
import {Trophy} from '@phosphor-icons/react';
import {useI18n} from './i18n.jsx';
import {TIERS,standing,requiredTier} from './valuation.js';
import {typesFor} from './game.js';

const KEY='jetrise-tier-best';
const read=()=>{try{const v=Number(localStorage.getItem(KEY));return Number.isFinite(v)&&localStorage.getItem(KEY)!==null?v:null;}catch{return null;}};
const write=v=>{try{localStorage.setItem(KEY,String(v));}catch{}};

/** Full-screen celebration the first time the airline reaches a higher standing tier. */
export function TierUp({game}){
 const {t:tx}=useI18n(),s=standing(game,typesFor(game)),index=TIERS.indexOf(s.tier),[shown,setShown]=useState(null),button=useRef(null);
 useEffect(()=>{const best=read();if(best===null){write(index);return;}if(index>best){write(index);setShown(index);window.jetriseAudio?.cue('success');}},[index]);
 useEffect(()=>{if(shown!==null)button.current?.focus();},[shown]);
 if(shown===null)return null;
 const tier=TIERS[shown],next=TIERS[shown+1],fresh=game.gameplay?.unlocks?Object.values(typesFor(game)).filter(t=>requiredTier(t)===tier).map(t=>t.name):[];
 return <div className="tier-up" onKeyDown={e=>e.key==='Escape'&&setShown(null)} role="dialog" aria-modal="true" aria-labelledby="tier-up-title">
  <div className="tier-confetti" aria-hidden="true">{Array.from({length:28},(_,i)=><i key={i} style={{'--x':(i*37%100)+'%','--d':(i%7)*.18+'s','--c':['#F5B700','#A3216F','#2B6CB0','#0E7A3E'][i%4]}}/>)}</div>
  <div className="tier-card"><span className="tier-medal"><Trophy size={54} weight="fill"/></span><small>{tx("Thăng hạng")}</small><h2 id="tier-up-title">{tx(tier.name)}</h2>
   <p>{next?tx("Mục tiêu tiếp theo: {0} (giá trị hãng gấp {1} lần vốn ban đầu).",{0:tx(next.name),1:next.multiple}):tx("Bạn đã đạt bậc cao nhất.")}</p>
   {fresh.length>0&&<p className="tier-unlocks">{tx("Mẫu mới mở khóa: {0}",{0:fresh.join(', ')})}</p>}
   <button ref={button} className="button primary" onClick={()=>setShown(null)}>{tx("Tiếp tục")}</button></div>
 </div>;
}
