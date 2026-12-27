import {useI18n} from './i18n.jsx';
import React,{useEffect,useId,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {AirplaneTilt,GlobeHemisphereEast,ListBullets,MapPin,Planet} from '@phosphor-icons/react';
import {useWorldLand} from './use-world-land.js';
import {airportList,getAirport} from './network.js';
import {fitBox,frameNetwork} from './map-framing.js';
import {Globe} from './Globe.jsx';
import {careerNetwork} from './globe-network.js';
import {clusterMapMarkers} from './map-markers.js';
import {MapRoutePicker} from './MapRoutePicker.jsx';
import {airportWeather} from './day-replay.js';
import {context,Engine,DAYS} from './game.js';
import {RIVAL_NAMES} from './strategy.js';
import {routeColor} from './route-colors.js';
import {airborneAt,busiestHour,alongPath,greatCircle,scheduledLegs,subsolar,terminator} from './live-map.js';

// One game hour every 2.5 s; the map shows a static noon under reduced motion.
const HOUR_MS=2500;
const compact=n=>'$'+(n>=1e6?(n/1e6).toFixed(n>=1e7?0:1)+'M':n>=1e3?Math.round(n/1e3)+'K':Math.round(n));
// Top-down airliner, nose up, 100-unit box; drop shadow suggests altitude.
const JET_BODY='M50 38L95 62L95 68L50 60L5 68L5 62ZM50 80L69 90L69 94L50 90L31 94L31 90ZM50 3C54.5 3 56 11 56 20L56 84C56 91 53 98 50 98C47 98 44 91 44 84L44 20C44 11 45.5 3 50 3Z';
const WEATHER_DEFS=<><symbol id="jr-storm" viewBox="0 0 48 48"><path d="M14 30a9 9 0 0 1 1-18 12 12 0 0 1 23 3 8 8 0 0 1-1 15z" fill="#5b6b82" stroke="#0F172A" strokeWidth="2"/><path d="M24 28l-5 9h5l-3 9 9-12h-5l3-6z" fill="#F5B700" stroke="#0F172A" strokeWidth="1.5" strokeLinejoin="round"/></symbol><symbol id="jr-fog" viewBox="0 0 48 48"><path d="M14 26a9 9 0 0 1 1-18 12 12 0 0 1 23 3 8 8 0 0 1-1 15z" fill="#e8edf3" stroke="#0F172A" strokeWidth="2"/><path d="M8 32h30M12 38h28M8 44h24" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round"/></symbol></>;
export const JET_DEFS=<symbol id="jr-jet-top" viewBox="0 0 100 100"><path d={JET_BODY} transform="translate(6 7)" fill="#0F172A" opacity=".18"/><path d="M50 38L95 62L95 68L50 60L5 68L5 62Z" fill="#e6ebf2" stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round"/><path d="M95 62L95 68L92 67.5L92 60.5ZM5 62L5 68L8 67.5L8 60.5Z" fill="var(--coral)"/><rect x="27.5" y="42" width="7" height="14" rx="3.5" fill="#b8c2d2" stroke="#0F172A" strokeWidth="1.6"/><rect x="65.5" y="42" width="7" height="14" rx="3.5" fill="#b8c2d2" stroke="#0F172A" strokeWidth="1.6"/><path d="M50 80L69 90L69 94L50 90L31 94L31 90Z" fill="#e6ebf2" stroke="#0F172A" strokeWidth="2" strokeLinejoin="round"/><path d="M50 3C54.5 3 56 11 56 20L56 84C56 91 53 98 50 98C47 98 44 91 44 84L44 20C44 11 45.5 3 50 3Z" fill="#fff" stroke="#0F172A" strokeWidth="2.2"/><path d="M46.5 10Q50 6.5 53.5 10L53.5 12.5L46.5 12.5Z" fill="#0F172A"/><path d="M50 82L50 97" stroke="var(--coral)" strokeWidth="4" strokeLinecap="round"/></symbol>;
const reducedMotion=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function useGameClock(begin){
 const[hour,setHour]=useState(()=>reducedMotion()?12:begin);
 useEffect(()=>{if(reducedMotion())return;let start=null,frame;const base=begin,tick=t=>{if(start===null)start=t;setHour((base+(t-start)/HOUR_MS)%24);frame=setTimeout(()=>requestAnimationFrame(tick),100);};frame=setTimeout(()=>requestAnimationFrame(tick),0);return()=>clearTimeout(frame);},[]);
 return hour;
}

export function GeoNetwork({game,routes,route,setRoute,lastProfits}){
 const WORLD_LAND=useWorldLand();
 const {t:tx,locale,airportLabel}=useI18n();
 const[view,setView]=useState('region'),global=view==='world',globe=view==='globe',uid=useId().replace(/:/g,''),r=routes[route],origin=getAirport(game,r.from),destination=getAirport(game,r.to),visible=routes.map((r,i)=>({r,i})).filter(({r,i})=>r.from===origin.iata&&(game.openedRoutes.includes(i)||i===route)),plane=useRef(null),pickerButton=useRef(null),[size,setSize]=useState({w:800,h:480}),[picker,setPicker]=useState(null);
 // Panels float over the map, so the network is framed inside the part they leave free.
 const inset=size.w>=1000?{top:110,right:450,bottom:120,left:50}:{top:112,right:46,bottom:84,left:46},free=(size.w-inset.left-inset.right)/Math.max(80,size.h-inset.top-inset.bottom);
 const base=frameNetwork([origin,...visible.map(({r})=>getAirport(game,r.to))],origin,global,Math.max(.6,Math.min(3,free))),box=fitBox(base.box,size,inset),frame={raw:base.raw,point:a=>{const p=base.raw(a);return {x:(p.x-box.x)/box.w*100,y:(p.y-box.y)/box.h*100};}},hub=frame.point(origin);
 const network=useMemo(()=>globe?careerNetwork(game,routes,route):null,[globe,game,routes.length,route]),[sky,setSky]=useState(null);
 useLayoutEffect(()=>{const observer=new ResizeObserver(([entry])=>{const {width,height}=entry.contentRect;if(width&&height){setSize({w:width,h:height});}});observer.observe(plane.current);return()=>observer.disconnect();},[]);
 const markers=clusterMapMarkers([{id:'hub-'+origin.iata,hub:true,...hub},...visible.map(({r,i})=>({id:'route-'+i,index:i,...frame.point(getAirport(game,r.to))}))],size.w,size.h);
 const openPicker=(event,indices=null)=>setPicker({indices,returnTo:event.currentTarget});
 const lights=airportList(game).filter(a=>a.major).map(a=>({...frame.raw(a),iata:a.iata})).filter(p=>p.x>box.x&&p.x<box.x+box.w&&p.y>box.y&&p.y<box.y+box.h).slice(0,320);
 // Today's fog and storms (the engine's deterministic weather) at the hub and the visible destinations.
 const weather=airportWeather([...new Set([origin.iata,...visible.map(({r})=>r.to)])],game.day);
 const projectPath=(a,b)=>{const start=frame.raw(a),pts=greatCircle(a,b,40);return pts.map(p=>({x:start.x+(p.lon-pts[0].lon)/360*1000,y:(90-p.lat)/180*500}));};
 const pathOf=useMemo(()=>{const cache=new Map();return (from,to)=>{const key=from+'>'+to;if(!cache.has(key))cache.set(key,projectPath(getAirport(game,from),getAirport(game,to)));return cache.get(key);};},[game,global,origin.iata]);
 const arc=to=>pathOf(origin.iata,to).map((p,i)=>(i?'L':'M')+p.x.toFixed(2)+' '+p.y.toFixed(2)).join(' ');
 // Living layer: today's scheduled legs on the visible routes fly in real game time, under the day/night terminator.
 const visibleSet=new Set(visible.map(({i})=>i));
 const legs=useMemo(()=>{const ctx=context(game);return scheduledLegs(game,routes,(p,ri)=>Engine.duration(ctx,p,ri),ri=>visibleSet.has(ri));},[game,routes,origin.iata,visible.length]);
 const hour=useGameClock(useMemo(()=>busiestHour(legs,6),[]));
 const flying=airborneAt(legs,hour).map(l=>({...l,...alongPath(pathOf(l.from,l.to),l.t)}));
 const sun=subsolar(game.day,hour,origin.lon),{line,darkPole}=terminator(sun,4),poleY=darkPole>0?0:500;
 const night=[-1000,0,1000].map(off=>`M ${line[0].lon/360*1000+500+off} ${poleY} `+line.map(p=>`L ${(p.lon/360*1000+500+off).toFixed(1)} ${((90-p.lat)/180*500).toFixed(1)}`).join(' ')+` L ${line.at(-1).lon/360*1000+500+off} ${poleY} Z`).join(' ');
 // Rival airlines' routes, drawn as thin coloured airways; contested markets are counted in the legend.
 const RIVAL_COLORS={swift:'#2B6CB0',aurelia:'#0E7A3E'},mk=(a,b)=>[a,b].sort().join('|'),mine=new Set(game.openedRoutes.map(i=>routes[i]&&mk(routes[i].from,routes[i].to)));
 const rivalLines=(game.strategy?.rivals||[]).flatMap(rv=>{const pairs=[...(rv.route!=null&&routes[rv.route]?[routes[rv.route]]:[]),...(rv.network?.routes||[])];return [...new Map(pairs.map(p=>[mk(p.from,p.to),p])).values()].filter(p=>getAirport(game,p.from)&&getAirport(game,p.to)).map(p=>({id:rv.id,from:p.from,to:p.to,contested:mine.has(mk(p.from,p.to))}));});
 const parked=Math.max(0,game.fleet.filter(p=>p.hub===origin.iata).length-flying.length);
 const shownHour=globe&&sky?sky.hour:hour,shownFlying=globe&&sky?sky.flying:flying.length,clock=String(Math.floor(shownHour)).padStart(2,'0')+':'+String(Math.floor(shownHour%1*60)).padStart(2,'0');
 return <section className={"world geo-network night-network chart-network modern-map"+(globe?" globe-view":"")} aria-label={tx("Sơ đồ mạng bay toàn cầu")}>
  <div className="network-atmosphere" aria-hidden="true"/>
  <div className="geo-title"><small><span className="network-status-dot"/>{game.airline.name} <span className="network-eyebrow-divider">/</span>{tx(" MẠNG BAY")}</small><p>{tx("{0} · {1} tuyến hiển thị",{0:airportLabel(game,origin.iata),1:tx(visible.length)})}</p><div className="map-view-controls" role="group" aria-label={tx("Phạm vi bản đồ")}><button aria-pressed={view==='region'} onClick={()=>setView('region')}><MapPin size={15}/>{tx(" Mạng hiện tại")}</button><button aria-pressed={global} onClick={()=>setView('world')}><GlobeHemisphereEast size={15}/>{tx(" Toàn cầu")}</button><button aria-pressed={globe} onClick={()=>setView('globe')}><Planet size={15}/>{tx("Địa cầu 3D")}</button></div></div>
  {globe&&<Globe network={network} brand={game.airline.color} selected={route} onSelect={setRoute} startHour={hour} controls layout={(w,h)=>w>=1000?{cx:(w-410)/2,cy:h/2,r:Math.min(h*.4,(w-410)*.42)}:{cx:w/2,cy:h*.52,r:Math.min(w*.42,h*.34)}} onTick={v=>setSky(s=>s&&s.flying===v.flying&&Math.floor(s.hour*6)===Math.floor(v.hour*6)?s:v)}/>}
  <div className="geo-plane" ref={plane} hidden={globe}><svg viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} preserveAspectRatio="none" aria-hidden="true"><defs>
   <linearGradient id={uid+'land'} gradientUnits="userSpaceOnUse" x1={box.x} y1={box.y} x2={box.x+box.w} y2={box.y+box.h}><stop stopColor="#123450"/><stop offset=".5" stopColor="#16425a"/><stop offset="1" stopColor="#0b223b"/></linearGradient>
   <filter id={uid+'glow'} x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation={box.w*.003}/></filter>
   {JET_DEFS}{WEATHER_DEFS}<radialGradient id={uid+'light'}><stop stopColor="#f8d59e" stopOpacity=".85"/><stop offset="1" stopColor="#f8d59e" stopOpacity="0"/></radialGradient>
  </defs><g className="geo-land">{[-1000,0,1000].map(offset=><g key={offset} transform={`translate(${offset} 0)`}>{WORLD_LAND.map((d,i)=><path key={i} d={d} style={{fill:`url(#${uid}land)`}}/>)}</g>)}</g>
  <g className="geo-graticule">{Array.from({length:37},(_,i)=><line key={'lon'+i} x1={-1000+i*1000/12} y1="0" x2={-1000+i*1000/12} y2="500"/>)}{Array.from({length:7},(_,i)=><line key={'lat'+i} x1="-1000" y1={i*500/6} x2="2000" y2={i*500/6}/>)}</g>
  <path className="geo-night" d={night}/>
  <g className="network-city-lights">{lights.map((p,i)=><g key={p.iata}><circle cx={p.x} cy={p.y} r={box.w*.005} fill={`url(#${uid}light)`} opacity=".2"/><circle cx={p.x} cy={p.y} r={box.w*(i%4===0?.00085:.00055)} fill={i%3?'#aacfe0':'#f8cf8f'} opacity={.45+i%4*.12}/></g>)}</g>
  {visible.map(({r,i})=><g key={r.code} className={i===route?'network-arc active':'network-arc'} style={{'--route':routeColor(i)}}><path className="arc-glow" filter={`url(#${uid}glow)`} d={arc(r.to)} vectorEffect="non-scaling-stroke"/><path className="arc-track" d={arc(r.to)} vectorEffect="non-scaling-stroke"/>{i===route&&!legs.length&&<g className="map-motion"><animateMotion path={arc(r.to)} dur="12s" repeatCount="indefinite" rotate="auto"/><use href="#jr-jet-top" x={-box.w*.028} y={-box.w*.028} width={box.w*.056} height={box.w*.056} transform="rotate(90)"/></g>}</g>)}
  <g className="rival-airways">{rivalLines.map((l,i)=><path key={l.id+i} d={pathOf(l.from,l.to).map((p,j)=>(j?'L':'M')+p.x.toFixed(2)+' '+p.y.toFixed(2)).join(' ')} stroke={RIVAL_COLORS[l.id]} transform={`translate(${box.w*(l.id==='swift'?.006:-.006)} ${box.w*(l.id==='swift'?-.004:.004)})`} vectorEffect="non-scaling-stroke"/>)}</g>
  <g className="network-weather">{weather.map(w=>{const p=frame.raw(getAirport(game,w.code));return <g key={w.code} className={'weather-icon '+w.kind}><circle className={'replay-weather '+w.kind} cx={p.x} cy={p.y} r={box.w*.014} vectorEffect="non-scaling-stroke"/><use href={w.kind==='storm'?'#jr-storm':'#jr-fog'} x={p.x-box.w*.017} y={p.y-box.w*.05} width={box.w*.034} height={box.w*.034}/></g>;})}</g>
  <g className="live-aircraft">{flying.map(f=><g key={f.id} transform={`translate(${f.x.toFixed(2)} ${f.y.toFixed(2)}) rotate(${f.angle.toFixed(1)}) scale(${(box.w*.0014).toFixed(4)})`} className={f.route===route?'active':''}><use href="#jr-jet-top" x="-16" y="-16" width="32" height="32" transform="rotate(90)"/></g>)}</g>
  <g className="map-exact-endpoints">{[origin,...visible.map(({r})=>getAirport(game,r.to))].map(a=>{const p=frame.raw(a);return <circle key={a.iata} cx={p.x} cy={p.y} r={box.w*.003} fill={a.iata===origin.iata?'#ffdfa5':'#9ee8ef'}/>;})}</g>
  </svg>{markers.map(group=>{
   const targets=group.members.filter(m=>!m.hub),hasHub=group.members.some(m=>m.hub),selected=targets.some(m=>m.index===route),style={left:group.x+'%',top:group.y+'%'};
   if(!targets.length)return <div key={group.key} className="network-map-marker map-hub-marker" style={style} title={airportLabel(game,origin.iata)}><svg className="hub-tower" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 22h6l-1-11h-4zM7 8h10l-2 3H9zM10 4h4v4h-4zM11.5 1h1v3h-1z" fill="currentColor"/></svg><b>{tx(origin.iata)}</b>{parked>0&&<small className="hub-parked" title={tx("{0} máy bay đang đậu",{0:parked})}><svg viewBox="0 0 100 100" aria-hidden="true"><use href="#jr-jet-top"/></svg>×{parked}</small>}</div>;
   const clustered=group.members.length>1,entry=routes[targets[0].index];
   return <button key={group.key} className={'network-map-marker '+(clustered?'map-cluster ':'')+(selected?'selected':'')} style={clustered?style:{...style,'--route':routeColor(targets[0].index)}} title={clustered?targets.map(m=>airportLabel(game,routes[m.index].to)).join(' · '):airportLabel(game,entry.to)} aria-label={clustered?tx("Chọn trong cụm {0} tuyến{1}",{0:targets.length,1:hasHub?tx(' gần hub ')+origin.iata:''}):tx("Chọn tuyến {0} đến {1}",{0:airportLabel(game,entry.from),1:airportLabel(game,entry.to)})} aria-pressed={selected} aria-haspopup={clustered?'dialog':undefined} onClick={e=>clustered?openPicker(e,targets.map(m=>m.index)):setRoute(targets[0].index)}>{clustered?<><span className="map-cluster-count">{tx(targets.length)}</span><span>{tx("tuyến")}{hasHub&&<small>{tx("Hub {0}",{0:tx(origin.iata)})}</small>}</span></>:<><span className={'map-marker-dot'+(getAirport(game,entry.to)?.major?' major':'')}/><b>{tx(entry.to)}</b>{lastProfits&&lastProfits.day===game.day-1&&lastProfits.routes[targets[0].index]!==undefined&&<em key={lastProfits.day} className={'map-profit '+(lastProfits.routes[targets[0].index]<0?'loss':'gain')}>{(lastProfits.routes[targets[0].index]<0?'−':'+')+compact(Math.abs(lastProfits.routes[targets[0].index]))}</em>}</>}</button>;
  })}</div>
  <div className="live-clock" aria-live="off"><b>{clock}</b><span>{tx(DAYS[(game.day-1)%7])}</span><small>{tx("{0} máy bay đang bay",{0:tx(shownFlying)})}</small></div>
  <div className="network-scene-footer"><div className="network-route-readout"><span className="network-route-icon"><AirplaneTilt size={22} weight="fill"/></span><div><small>{tx("TUYẾN ĐANG CHỌN")}</small><b>{tx(origin.iata)}<span>↔</span>{tx(destination.iata)}</b><p>{tx("{0} km · {1}",{0:tx(r.km.toLocaleString(locale)),1:game.openedRoutes.includes(route)?tx("Đã mở khai thác"):tx("Chưa mở tuyến")})}</p></div></div><button ref={pickerButton} className="map-pick-button" aria-haspopup="dialog" onClick={openPicker}><ListBullets size={19}/><span>{tx("Chọn tuyến")}</span><b>{tx(visible.length)}</b></button></div>
  {!globe&&rivalLines.length>0&&<ul className="rival-legend">{Object.keys(RIVAL_COLORS).filter(id=>rivalLines.some(l=>l.id===id)).map(id=>{const c=rivalLines.filter(l=>l.id===id&&l.contested).length;return <li key={id}><i style={{background:RIVAL_COLORS[id]}}/>{RIVAL_NAMES[id]}{c>0&&<b>{tx("{0} tuyến cạnh tranh",{0:c})}</b>}</li>;})}</ul>}
  {weather.length>0&&<ul className="replay-legend network-weather-legend">{weather.map(w=><li key={w.code} className={'weather-'+w.kind}>{tx("{0} tại {1} · nhu cầu {2}%",{0:tx(w.kind==='storm'?'Bão':'Sương mù'),1:w.code,2:w.demand})}</li>)}</ul>}
  <p className="geo-caption">{tx("Bản đồ đêm minh họa · {0} · Bấm cụm để chọn từng tuyến",{0:global?tx("Toàn cầu"):tx("Tự căn theo mạng bay")})}</p>
  {picker&&<MapRoutePicker game={game} entries={visible} route={route} origin={origin.iata} initialIndices={picker.indices} returnTo={picker.returnTo} fallback={pickerButton} onSelect={i=>{setRoute(i);setPicker(null);}} onClose={()=>setPicker(null)}/>}
 </section>;
}
