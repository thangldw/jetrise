import React,{useState} from 'react';
import {Compass,Graph,CalendarDots,Play,Handshake,ChartLineUp,Lifebuoy,Flag,Airplane,Sword,Check,Question,ClipboardText,ListBullets} from '@phosphor-icons/react';
import {useI18n} from './i18n.jsx';
import {AchievementGrid} from './Achievements.jsx';

/** Collapsed "?" help: keeps explanatory paragraphs one tap away instead of always on screen. */
export function Hint({children,label='Cách dùng'}){
  const {t:tx}=useI18n(),[shown,setShown]=useState(false);
  return <div className="hint"><button type="button" className="hint-toggle" aria-expanded={shown} onClick={()=>setShown(v=>!v)}><Question size={14} weight="bold"/>{tx(label)}</button>{shown&&<p>{children}</p>}</div>;
}

// Tab → icon and one-line purpose; kept short so the guide reads like a quest board.
export const TAB_ICONS={guide:Compass,competition:Sword,'network-study':Graph,'fleet-policy':Airplane,contracts:Handshake,market:ChartLineUp,recovery:Lifebuoy,campaign:Flag,review:ClipboardText,'leg-ledger':ListBullets};
const TILES=[
  ['competition','Cạnh tranh','Đặt giá và chiến lược so với hãng AI.'],
  ['network-study','Thiết kế mạng','Thử slot, hub và tuyến trước khi mở.'],
  ['fleet-policy','Đội bay & dự phòng','Giữ máy bay dự phòng cho ngày bão.'],
  ['contracts','Hợp đồng','Khách cố định, doanh thu ổn định.'],
  ['market','Thị trường','Đón chu kỳ kinh tế và sự kiện.'],
  ['recovery','Cứu chuyến','Cứu chuyến sắp huỷ bằng 1 chạm.'],
  ['campaign','Chiến dịch','6 mục tiêu, nhận thưởng khi đạt.']
];

export function StrategyGuide({game,go,open}){
  const {t:tx}=useI18n(),active=game.gameplay.contracts.filter(c=>c.status==='active').length,flew=game.tycoon.history.length>0;
  const steps=[
    {icon:Graph,title:'Mở đường bay',hint:'Chọn tuyến nhiều khách trong tầm bay.',done:game.openedRoutes.length>0,run:()=>open('routes',{section:'create'})},
    {icon:CalendarDots,title:'Xếp lịch bay',hint:'Giờ cố định mỗi ngày, hoặc để tự động xếp.',done:game.tycoon.schedules.length>0,run:()=>open('planner')},
    {icon:Play,title:'Chạy ngày',hint:'Xem lãi lỗ, sửa giá và lịch.',done:flew,run:()=>open('planner')},
    {icon:Handshake,title:'Nhận hợp đồng',hint:'Khách cố định giúp lãi ổn định.',done:active>0,run:()=>go('contracts')}
  ],next=steps.find(s=>!s.done);
  return <div className="strategy-guide">
    <section className="guide-quest" aria-label={tx("Vòng chơi")}>
      <h3>{tx("Vòng chơi")}</h3>
      <ol>{steps.map((s,i)=>{const Icon=s.icon;return <li key={s.title} className={s.done?'done':s===next?'current':''}><span className="guide-badge">{s.done?<Check size={18} weight="bold"/>:<Icon size={20} weight="bold"/>}</span><div><b>{i+1}. {tx(s.title)}</b><small>{tx(s.hint)}</small></div>{s===next&&<button className="button primary" onClick={s.run}>{tx("Làm ngay")}</button>}</li>;})}</ol>
      {!next&&<p className="guide-done">{tx("Vòng chơi đã chạy. Mở rộng bằng các tab bên dưới.")}</p>}
    </section>
    <section aria-label={tx("Mỗi tab dùng để làm gì")}>
      <h3>{tx("Mỗi tab dùng để làm gì")}</h3>
      <div className="guide-tiles">{TILES.map(([id,name,desc])=>{const Icon=TAB_ICONS[id];return <button key={id} className="guide-tile" onClick={()=>go(id)}><Icon size={26} weight="duotone"/><b>{tx(name)}</b><small>{tx(desc)}</small></button>;})}</div>
    </section>
    <AchievementGrid game={game}/>
    <section className="guide-tips" aria-label={tx("Mẹo nhanh")}>
      <h3>{tx("Mẹo nhanh")}</h3>
      <ul><li>{tx("Lãi tăng khi ghế đầy: chỉnh giá trước, thêm chuyến sau.")}</li><li>{tx("Giữ 1 máy bay dự phòng để cứu chuyến khi có sự cố.")}</li><li>{tx("Giai đoạn suy thoái: giảm chuyến, giữ tiền mặt.")}</li></ul>
    </section>
  </div>;
}
