import React,{useEffect,useMemo,useRef} from 'react';
import {Play,BookOpen} from '@phosphor-icons/react';
import {useI18n,LanguageSelect} from './i18n.jsx';
import {SupportButton} from './Support.jsx';
import {Globe} from './Globe.jsx';
import {getAirport,airportList} from './network.js';
import {detectMarket,scenariosFor} from './scenarios.js';

// The wordmark over a sunrise on the horizon. The globe is centred on the player's home: the career's hub, or for a new
// player the main hub of the market detected from timezone and language (no network lookup). Demo flights fan out from it.
const COLORS=['#FF8A3D','#5AA2F0','#4CC38A','#FFD166'],TILT=50;
const horizon=(w,h)=>{const r=Math.max(w*.62,h*.78);return {cx:w/2,cy:h*.56+r,r};};
export function TitleScreen({game,onStart,onGuide}){
 const {t:tx}=useI18n(),start=useRef(null),fresh=!game.setupComplete||(game.founding&&game.founding.stage!=='done');
 useEffect(()=>{start.current?.focus({preventScroll:true});},[]);
 const {network,camera}=useMemo(()=>{
  const home=getAirport(game,game.setupComplete?game.airline.origin:scenariosFor(detectMarket())[0]?.origin)||getAirport(game,'HAN');
  const near=airportList(game).filter(a=>a.major&&a.iata!==home.iata).map(a=>{const x=(a.lon-home.lon)*Math.cos(home.lat*Math.PI/180),y=a.lat-home.lat;return {...a,d:Math.hypot(x,y),angle:Math.atan2(y,x)};}).filter(a=>a.d>7&&a.d<32).sort((a,b)=>b.d-a.d);
  // Spread the destinations around the compass instead of taking four neighbours in one direction.
  const spokes=[];for(const a of near){if(spokes.every(b=>Math.abs(Math.atan2(Math.sin(a.angle-b.angle),Math.cos(a.angle-b.angle)))>.9))spokes.push(a);if(spokes.length===4)break;}
  const arcs=spokes.map((a,i)=>({index:i,from:home.iata,to:a.iata,color:COLORS[i]})),legs=spokes.flatMap((a,i)=>[0,6,12,18].flatMap(h=>[{id:a.iata+h,route:i,from:home.iata,to:a.iata,departure:h+i,arrival:h+i+2.6},{id:a.iata+h+'b',route:i,from:a.iata,to:home.iata,departure:h+i+3,arrival:h+i+5.6}]));
  return {network:{points:[home,...spokes].map((a,i)=>({iata:a.iata,lat:a.lat,lon:a.lon,hub:!i,index:i?i-1:null})),arcs,rivals:[],legs,day:80,homeLon:home.lon,airports:Object.fromEntries([home,...spokes].map(a=>[a.iata,a]))},camera:{lat:home.lat-TILT,lon:home.lon,zoom:1}};
 },[game.setupComplete,game.airline?.origin]);
 return <div className="title-screen">
  <Globe className="title-globe" network={network} camera={camera} layout={horizon} startHour={6.4} interactive={false}/>
  <main className="title-card">
   <h1>Jet<span>Rise</span></h1><p>{tx("Xây hãng bay của bạn, từ 2 máy bay đến toàn cầu.")}</p>
   <div className="title-actions"><button ref={start} className="button primary title-play" onClick={onStart}><Play size={22} weight="fill"/>{fresh?tx("Lập hãng mới"):tx("Tiếp tục {0}",{0:game.airline?.name||''})}</button>{!fresh&&<button className="button" onClick={onGuide}><BookOpen size={20}/>{tx("Cách chơi")}</button>}</div>
  </main>
  <div className="title-lang"><LanguageSelect/><SupportButton/></div>
 </div>;
}
