import React,{useEffect,useRef} from 'react';
import {Play,BookOpen} from '@phosphor-icons/react';
import {useI18n,LanguageSelect} from './i18n.jsx';
import {useWorldLand} from './use-world-land.js';
import {JET_DEFS} from './GeoNetwork.jsx';

// Title card over a chart-style map of East Asia; one jet crosses the screen. Shown once per browser session.
const VIEW='690 150 150 90';
export function TitleScreen({game,onStart,onGuide}){
 const WORLD_LAND=useWorldLand();
 const {t:tx}=useI18n(),start=useRef(null),fresh=!game.setupComplete||(game.founding&&game.founding.stage!=='done');
 useEffect(()=>{start.current?.focus();},[]);
 return <div className="title-screen">
  <svg className="title-map" viewBox={VIEW} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
   <rect x="0" y="0" width="1000" height="500" fill="#D6E6FB"/>
   <g stroke="#BDD3F1" strokeWidth=".1">{Array.from({length:30},(_,i)=><line key={'v'+i} x1={690+i*5} y1="150" x2={690+i*5} y2="240"/>)}{Array.from({length:20},(_,i)=><line key={'h'+i} x1="690" y1={150+i*5} x2="840" y2={150+i*5}/>)}</g>
   {WORLD_LAND.map((d,i)=><path key={i} d={d} fill="#FCFDFF" stroke="#C9D6EA" strokeWidth=".15"/>)}
   <path id="title-route" d="M700 228 Q760 150 838 176" fill="none" stroke="#FF4D6D" strokeWidth=".7" strokeLinecap="round"/>
  </svg>
  <svg width="0" height="0" style={{position:'absolute'}} aria-hidden="true"><defs>{JET_DEFS}</defs></svg>
  <svg className="title-jet" viewBox="0 0 100 100" aria-hidden="true"><use href="#jr-jet-top"/></svg>
  <div className="title-card">
   <h1>JetRise</h1><p>{tx("Xây hãng bay của bạn, từ 2 máy bay đến toàn cầu.")}</p>
   <div className="title-actions"><button ref={start} className="button primary title-play" onClick={onStart}><Play size={22} weight="fill"/>{fresh?tx("Lập hãng mới"):tx("Tiếp tục {0}",{0:game.airline?.name||''})}</button>{!fresh&&<button className="button" onClick={onGuide}><BookOpen size={20}/>{tx("Cách chơi")}</button>}</div>
   <div className="title-lang"><LanguageSelect/></div>
  </div>
 </div>;
}
