import React,{useMemo,useRef,useState} from 'react';
import {FastForward,Graph,ShareNetwork,WarningCircle} from '@phosphor-icons/react';
import {useI18n} from './i18n.jsx';
import {DAYS,money} from './game.js';
import {Globe} from './Globe.jsx';
import {careerNetwork} from './globe-network.js';
import {airborneAt,busiestHour} from './live-map.js';

const wide=(w,h)=>w<760?{cx:w*.5,cy:Math.min(w*.4,156)+26,r:Math.min(w*.4,156)}:{cx:w*.73,cy:h*.53,r:Math.min(h*.45,w*.24)};
const clockText=hour=>String(Math.floor(hour)).padStart(2,'0')+':'+String(Math.floor(hour%1*60)).padStart(2,'0');
/** Headquarters opens on the airline itself: its live network on the globe, today's forecast and the main actions. */
export function AirlineHero({game,routes,outlook,utilization,open,navigate,setRoute}){
 const {t:tx,number,locale,cityName}=useI18n(),network=useMemo(()=>careerNetwork(game,routes),[game,routes.length]),startHour=useMemo(()=>busiestHour(network.legs),[]),[live,setLive]=useState({clock:clockText(startHour),flying:airborneAt(network.legs,startHour).length}),shown=useRef('');
 const tick=({hour,flying})=>{const clock=clockText(Math.floor(hour*6)/6),key=clock+flying;if(key!==shown.current){shown.current=key;setLive({clock,flying});}};
 const r=outlook.report,headline=r.cancelled?"Ổn định khai thác trước khi mở rộng.":outlook.idle.length?"Đội bay sẵn sàng. Đến lúc cất cánh.":"Mạng bay đang vận hành. Chọn bước tiếp theo.";
 return <section className="airline-hero" aria-labelledby="airline-hero-title">
  <Globe network={network} brand={game.airline.color} layout={wide} startHour={startHour} onTick={tick} onSelect={i=>{setRoute(i);navigate('network','map');}}/>
  <div className="hero-copy">
   <p className="hero-live"><i aria-hidden="true"/><b>{live.clock}</b><span>{tx(DAYS[(game.day-1)%7])} · {cityName(game,game.airline.origin)||game.airline.origin}</span><span>{tx("{0} máy bay đang bay",{0:live.flying})}</span></p>
   <h2 id="airline-hero-title">{tx(headline)}</h2>
   <dl className="hero-metrics">
    <div><dt>{tx("Lợi nhuận dự kiến hôm nay")}</dt><dd className={r.profit<0?'negative':''}>{money(r.profit)}</dd></div>
    <div><dt>{tx("Hành khách dự kiến")}</dt><dd>{number(r.pax)}</dd></div>
    <div><dt>{tx("Mức sử dụng đội bay / tuần")}</dt><dd>{new Intl.NumberFormat(locale,{maximumFractionDigits:0}).format(utilization)}%</dd></div>
    <div><dt>{tx("Máy bay sẵn sàng")}</dt><dd>{outlook.ready}/{game.fleet.length}</dd></div>
   </dl>
   {r.cancelled>0&&<button className="hero-warning" onClick={()=>open('gameplay',{section:'recovery'})}><WarningCircle size={20} weight="fill"/>{tx("{0} chặng có nguy cơ huỷ hôm nay",{0:r.cancelled})}</button>}
   <div className="hero-actions"><button className="hero-button strong" onClick={()=>open('day-brief')}><FastForward size={20} weight="fill"/>{tx("Chạy một hoặc nhiều ngày")}</button><button className="hero-button" onClick={()=>navigate('network','map')}><Graph size={20}/>{tx("Mở bản đồ")}</button><button className="hero-button" onClick={()=>open('share')}><ShareNetwork size={20}/>{tx("Thẻ hãng bay")}</button></div>
  </div>
 </section>;
}
