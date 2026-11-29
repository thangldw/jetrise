import React from 'react';
import {useI18n} from './i18n.jsx';
import {RIVAL_NAMES} from './strategy.js';

// Each rival has a fixed style in the rules (Swift undercuts on fare, Aurelia sells comfort); this card gives them a face.
const PERSONA={swift:{tag:'Giá rẻ',color:'#2B6CB0'},aurelia:{tag:'Cao cấp',color:'#0E7A3E'}};
export function RivalNews({game,routes,money,navigate}){
 const {t:tx}=useI18n(),rivals=game.strategy?.rivals;if(!rivals?.length)return null;
 return <section className="rival-news" aria-label={tx("Tin đối thủ")}><h3>{tx("Tin đối thủ")}</h3><ul>{rivals.map(r=>{const route=r.route!=null?routes[r.route]:null,load=r.weekSeats?Math.round(r.weekPax/r.weekSeats*100):null;return <li key={r.id}>
  <span className="rival-badge" style={{background:PERSONA[r.id].color}}>{RIVAL_NAMES[r.id][0]}</span>
  <div><b>{RIVAL_NAMES[r.id]} <em>{tx(PERSONA[r.id].tag)}</em></b><small>{tx(r.notice||'')}</small></div>
  <dl><div><dt>{tx("Tuyến")}</dt><dd>{route?route.from+' ⇄ '+route.to:'—'}</dd></div><div><dt>{tx("Giá so với chuẩn")}</dt><dd>{Math.round(r.fare*100)}%</dd></div><div><dt>{tx("Lấp đầy tuần")}</dt><dd>{load===null?'—':load+'%'}</dd></div><div><dt>{tx("Lãi tuần")}</dt><dd className={r.weekProfit<0?'negative':''}>{money(Math.round(r.weekProfit))}</dd></div></dl></li>;})}</ul>
  <button className="button" onClick={()=>navigate('strategy')}>{tx("Xem cạnh tranh")}</button></section>;
}
