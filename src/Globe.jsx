import React,{useEffect,useRef,useState} from 'react';
import {Minus,Plus,Crosshair} from '@phosphor-icons/react';
import {useI18n} from './i18n.jsx';
import {cameraBasis,frameGlobe} from './globe-math.js';
import {drawOverlay} from './globe-overlay.js';
import {subsolar} from './live-map.js';
import {AIRPORTS} from './network.js';

const HOUR_MS=2500,reducedMotion=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const centred=(w,h)=>({cx:w/2,cy:h/2,r:Math.min(w,h)*.43});
const ease=k=>1-(1-k)**3;

/**
 * Living globe. `network` comes from careerNetwork(); `layout(w,h)` places the globe inside its box.
 * It stops drawing while off screen, and shows a still noon view under reduced motion.
 */
export function Globe({network,brand='#FF5A36',selected,onSelect,layout=centred,camera,startHour=7,controls=false,interactive=true,labels=true,onTick,className='',label}){
 const {t:tx}=useI18n(),host=useRef(null),live=useRef({}),api=useRef(null),[failed,setFailed]=useState(false);
 Object.assign(live.current,{network,brand,selected,onSelect,layout,camera,labels,onTick});
 const target=()=>live.current.camera||frameGlobe(network.points),framing=network.points.map(p=>p.iata).join();
 useEffect(()=>{api.current?.fly(target());},[framing]);
 // Selecting a route turns the globe towards it.
 useEffect(()=>{const a=network.arcs.find(x=>x.index===selected);if(a&&api.current&&!live.current.camera)api.current.fly(frameGlobe([network.airports[a.from],network.airports[a.to]],1.9));},[selected]);
 useEffect(()=>{
  let stopped=false,cleanup=()=>{};
  import('./globe-renderer.js').then(({createGlobeRenderer})=>{
   if(stopped)return;
   const el=host.current,earth=document.createElement('canvas'),sky=document.createElement('canvas'),still=reducedMotion();
   const renderer=createGlobeRenderer(earth,Object.values(AIRPORTS).filter(a=>a.major));
   if(!renderer){setFailed(true);return;}
   el.prepend(earth,sky);
   const ctx=sky.getContext('2d'),view={...target()},dpr=Math.min(2,window.devicePixelRatio||1),gpu=Math.min(1.5,dpr);
   let w=0,h=0,raf=0,shown=true,last=0,ticked=0,clock=0,flight=null,drag=null,hover=null,points=[],dirty=true;
   const frame=now=>{
    raf=shown?requestAnimationFrame(frame):0;
    const busy=drag||flight||dirty;
    if(!w||(still&&!busy)||(!busy&&now-last<32))return;
    clock+=still||!last?0:Math.min(100,now-last);last=now;dirty=false;
    if(flight){flight.t0??=now;const k=still?1:Math.min(1,(now-flight.t0)/1100),e=ease(k);for(const key of ['lat','lon','zoom'])view[key]=flight.from[key]+(flight.to[key]-flight.from[key])*e;if(k===1)flight=null;}
    const s=live.current,hour=still?12:(startHour+clock/HOUR_MS)%24,base=s.layout(w,h),place={cx:base.cx,cy:base.cy,r:base.r*view.zoom};
    // A slow sway keeps the scene alive without carrying the network out of view.
    const basis=cameraBasis({lat:view.lat,lon:view.lon+(still||drag?0:Math.sin(clock/9000)*4)});
    renderer.draw({cx:place.cx*gpu,cy:place.cy*gpu,r:place.r*gpu},basis,subsolar(s.network.day,hour,s.network.homeLon),clock/9e5);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const drawn=drawOverlay(ctx,{network:s.network,basis,view:place,hour,selected:s.selected,hover,brand:s.brand,width:w,height:h,labels:s.labels});points=drawn.visible;
    if(now-ticked>250){ticked=now;s.onTick?.({hour,flying:drawn.flying});}
   };
   const wake=()=>{dirty=true;if(!raf&&shown){last=0;raf=requestAnimationFrame(frame);}};
   const resize=new ResizeObserver(([entry])=>{w=entry.contentRect.width;h=entry.contentRect.height;if(!w||!h)return;earth.width=Math.round(w*gpu);earth.height=Math.round(h*gpu);sky.width=Math.round(w*dpr);sky.height=Math.round(h*dpr);wake();});
   const seen=new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;if(shown)wake();else{cancelAnimationFrame(raf);raf=0;}});
   resize.observe(el);seen.observe(el);
   const zoom=f=>{view.zoom=Math.max(.8,Math.min(4,view.zoom*f));flight=null;wake();};
   const near=e=>{const box=el.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top;return points.map(p=>({p,d:Math.hypot(p.x-x,p.y-y)})).filter(o=>o.d<24).sort((a,b)=>a.d-b.d)[0]?.p;};
   const down=e=>{if(e.button)return;drag={x:e.clientX,y:e.clientY,moved:0};flight=null;sky.setPointerCapture(e.pointerId);};
   const move=e=>{
    if(!drag){const p=near(e);hover=p?.iata||null;sky.style.cursor=p&&live.current.onSelect&&p.index!==null?'pointer':'grab';return;}
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y,turn=57.3/(live.current.layout(w,h).r*view.zoom);drag.x=e.clientX;drag.y=e.clientY;drag.moved+=Math.abs(dx)+Math.abs(dy);
    view.lon-=dx*turn;view.lat=Math.max(-80,Math.min(80,view.lat+dy*turn));dirty=true;
   };
   const up=e=>{const click=drag&&drag.moved<6;drag=null;wake();if(click){const p=near(e);if(p&&p.index!==null)live.current.onSelect?.(p.index);}};
   const cancel=()=>{drag=null;};
   const wheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015));};
   if(interactive){sky.addEventListener('pointerdown',down);sky.addEventListener('pointermove',move);sky.addEventListener('pointerup',up);sky.addEventListener('pointercancel',cancel);if(controls)sky.addEventListener('wheel',wheel,{passive:false});}
   // The browser may reclaim the GPU context; the flat map and the hero backdrop still work without it.
   const lost=()=>{if(!stopped)setFailed(true);};
   earth.addEventListener('webglcontextlost',lost);
   api.current={zoom,redraw:wake,fly:to=>{const lon=view.lon+((to.lon-view.lon+540)%360+360)%360-180;flight={from:{...view},to:{...to,lon}};wake();}};
   el.dataset.ready='true';
   cleanup=()=>{cancelAnimationFrame(raf);resize.disconnect();seen.disconnect();api.current=null;earth.removeEventListener('webglcontextlost',lost);renderer.dispose();earth.remove();sky.remove();delete el.dataset.ready;};
  }).catch(()=>{if(!stopped)setFailed(true);});
  return()=>{stopped=true;cleanup();};
 },[]);
 useEffect(()=>{api.current?.redraw();},[network,selected,brand]);
 return <div className={'globe '+(interactive?'globe-interactive ':'')+className}>
  <div className="globe-canvas" ref={host} role="img" aria-label={label||tx("Quả địa cầu với mạng bay của hãng")}/>
  {failed&&<p className="globe-fallback">{tx("Thiết bị này không hiển thị được quả địa cầu 3D. Bản đồ phẳng vẫn dùng bình thường.")}</p>}
  {controls&&!failed&&<div className="globe-controls" role="group" aria-label={tx("Điều khiển quả địa cầu")}><button type="button" aria-label={tx("Phóng to")} onClick={()=>api.current?.zoom(1.35)}><Plus size={18} weight="bold"/></button><button type="button" aria-label={tx("Thu nhỏ")} onClick={()=>api.current?.zoom(1/1.35)}><Minus size={18} weight="bold"/></button><button type="button" aria-label={tx("Về mạng bay của hãng")} onClick={()=>api.current?.fly(target())}><Crosshair size={18} weight="bold"/></button></div>}
 </div>;
}
