import React,{useEffect,useRef,useState} from 'react';
import {DownloadSimple,ShareNetwork} from '@phosphor-icons/react';
import {useI18n} from './i18n.jsx';
import {AirlineMark} from './AirlineMark.jsx';
import {money,routesFor,typesFor} from './game.js';
import {AIRPORTS,getAirport} from './network.js';
import {standing} from './valuation.js';
import {careerNetwork} from './globe-network.js';
import {cameraBasis,frameGlobe} from './globe-math.js';
import {drawOverlay} from './globe-overlay.js';

const W=1200,H=630;
const short=n=>{const a=Math.abs(n),s=n<0?'−$':'$';return a>=1e9?s+(a/1e9).toFixed(1)+'B':a>=1e6?s+(a/1e6).toFixed(1)+'M':money(n);};
/** A 1200×630 picture of the airline, drawn on this device. Nothing is uploaded. */
export function ShareCard({game,Button}){
 const {t:tx,number,cityName}=useI18n(),canvas=useRef(null),logo=useRef(null),[file,setFile]=useState(null),[note,setNote]=useState('');
 const name=game.airline.name,slug=name.normalize('NFKD').replace(/[^\w]+/g,'-').replace(/^-|-$/g,'').toLowerCase()||'airline';
 useEffect(()=>{let live=true;(async()=>{
  const c=canvas.current,x=c.getContext('2d'),brand=game.airline.color,font=(w,s)=>`${w} ${s}px "Be Vietnam Pro",system-ui,sans-serif`;
  const [{createGlobeRenderer}]=await Promise.all([import('./globe-renderer.js'),document.fonts?.load(font(800,40),name),document.fonts?.load(font(600,20),name)]);if(!live)return;
  const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#071129');g.addColorStop(1,'#12305e');x.fillStyle=g;x.fillRect(0,0,W,H);
  for(let i=0;i<140;i++){x.fillStyle=`rgba(255,255,255,${.12+i*37%60/100})`;x.fillRect(i*397%W,i*211%H,i%9?1.2:2.2,i%9?1.2:2.2);}
  const network=careerNetwork(game,routesFor(game)),view=frameGlobe(network.points,1.7),place={cx:850,cy:330,r:250*Math.min(1.35,view.zoom)},basis=cameraBasis(view),earth=document.createElement('canvas');earth.width=W;earth.height=H;
  const renderer=createGlobeRenderer(earth,Object.values(AIRPORTS).filter(a=>a.major));
  if(renderer){renderer.draw(place,basis,{lat:12,lon:view.lon-38},0);x.drawImage(earth,0,0);renderer.dispose();}
  const top=document.createElement('canvas');top.width=W;top.height=H;drawOverlay(top.getContext('2d'),{network,basis,view:place,hour:12,brand,width:W,height:H});x.drawImage(top,0,0);
  const fade=x.createLinearGradient(300,0,720,0);fade.addColorStop(0,'rgba(7,17,41,.94)');fade.addColorStop(1,'rgba(7,17,41,0)');x.fillStyle=fade;x.fillRect(0,0,W,H);
  x.fillStyle=brand;x.beginPath();x.roundRect(64,64,84,84,24);x.fill();
  const svg=logo.current?.querySelector('svg')?.cloneNode(true);
  if(svg){svg.setAttribute('fill','#ffffff');svg.setAttribute('xmlns','http://www.w3.org/2000/svg');svg.setAttribute('width','52');svg.setAttribute('height','52');const image=new Image();image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.outerHTML);await image.decode().then(()=>x.drawImage(image,80,80,52,52),()=>{});}
  if(!live)return;
  const s=standing(game,typesFor(game));x.textBaseline='alphabetic';x.fillStyle='#fff';let size=68;do{size-=2;x.font=font(800,size);}while(x.measureText(name).width>560&&size>30);x.fillText(name,64,228);
  x.fillStyle='#FFB08A';x.font=font(700,24);x.fillText(tx(s.tier.name)+' · '+tx("Ngày {0}",{0:game.day}),64,270);
  const home=getAirport(game,game.airline.origin);x.fillStyle='#A9BCDC';x.font=font(500,20);x.fillText((cityName(game,game.airline.origin)||home?.city||'')+' ('+game.airline.origin+')',64,302);
  [[tx("Giá trị hãng"),short(s.value.total)],[tx("Đội bay"),number(game.fleet.length)],[tx("Số đường bay"),number(game.openedRoutes.length)],[tx("Khách gần đây"),number(game.tycoon.history.reduce((n,h)=>n+h.pax,0))]].forEach(([label,value],i)=>{const px=64+i%2*230,py=396+Math.floor(i/2)*96;x.fillStyle='#A9BCDC';x.font=font(600,17);x.fillText(label,px,py-38);x.fillStyle='#fff';x.font=font(800,38);x.fillText(value,px,py);});
  x.fillStyle='#fff';x.font=font(800,24);x.fillText('Jet',64,578);const jet=x.measureText('Jet').width;x.fillStyle='#FF6A3D';x.fillText('Rise',64+jet,578);
  c.toBlob(blob=>{if(live&&blob)setFile(new File([blob],slug+'-jetrise.png',{type:'image/png'}));},'image/png');
 })().catch(()=>{if(live)setNote('Chưa tạo được ảnh. Thử mở lại cửa sổ này.');});return()=>{live=false;};},[game,tx]);
 const save=()=>{const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 const canShare=!!file&&typeof navigator.canShare==='function'&&navigator.canShare({files:[file]});
 return <div className="share-card"><canvas ref={canvas} width={W} height={H} role="img" aria-label={tx("Thẻ hãng bay {0}",{0:name})}/><span ref={logo} hidden><AirlineMark logo={game.airline.logo}/></span><p>{tx("Ảnh được vẽ ngay trên thiết bị của bạn; game không gửi đi đâu cả.")}</p><p className="form-error" role="status">{tx(note)}</p><div className="modal-actions"><Button primary data-initial icon={DownloadSimple} disabled={!file} onClick={save}>{tx("Lưu ảnh PNG")}</Button>{canShare&&<Button icon={ShareNetwork} onClick={()=>navigator.share({files:[file],title:name}).catch(()=>{})}>{tx("Chia sẻ")}</Button>}</div></div>;
}
