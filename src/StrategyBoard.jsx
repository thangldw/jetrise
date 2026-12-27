import React,{useMemo} from 'react';
import {ArrowRight,ChartLineUp,CloudLightning,Drop,Flag,Handshake,Lifebuoy,Sword,TrendDown,TrendUp} from '@phosphor-icons/react';
import {useI18n} from './i18n.jsx';
import {money} from './game.js';
import {HORIZON_DAYS,marketSplit,strategyHorizon,strategyPriorities} from './war-room.js';

const LANES={economy:['Chu kỳ','market'],events:['Sự kiện','market'],contracts:['Hợp đồng','contracts'],leases:['Thuê máy bay',null]};
const percent=n=>(n>=1?'+':'')+Math.round((n-1)*100)+'%';
const EVENT_ICONS={fuel:Drop,storm:CloudLightning,tourism:TrendUp,low:TrendDown};
const EVENT_ADVICE={tourism:'Khách tăng: thêm chuyến hoặc nâng giá vé.',fuel:'Nhiên liệu đắt lên: cân nhắc dự trữ trước.',low:'Khách giảm: bớt chuyến dư ghế, dời bảo dưỡng vào lúc này.',storm:'Khách giảm mạnh: giữ tiền mặt và máy bay dự phòng.'};

/** Opening view of the strategy office: two weeks ahead on one axis, then the decisions that are waiting. */
export function StrategyBoard({game,ctx,reports,goals,Button,act,busy,go,open}){
 const {t:tx,number,locale}=useI18n();
 const horizon=useMemo(()=>strategyHorizon(game,ctx,reports),[game,ctx,reports]),priorities=useMemo(()=>strategyPriorities(game,ctx,reports,goals),[game,ctx,reports]),split=useMemo(()=>marketSplit(reports[0]?.report),[reports]);
 const compact=n=>new Intl.NumberFormat(locale,{style:'currency',currency:'USD',notation:'compact',maximumFractionDigits:Math.abs(n)<1e6?0:1}).format(n);
 const known=horizon.days.filter(d=>d.profit!==null),total=known.reduce((n,d)=>n+d.profit,0),peak=Math.max(1,...known.map(d=>Math.abs(d.profit)));
 const route=i=>`${ctx.routes[i].from} ↔ ${ctx.routes[i].to}`;
 const weekday=day=>new Intl.DateTimeFormat(locale,{weekday:locale.startsWith('en')?'short':'narrow',timeZone:'UTC'}).format(Date.UTC(2024,0,1+(day-1)%7));
 const spanText=s=>s.kind==='phase'?tx(s.name):s.kind==='lease'?s.plane:s.kind==='contract'?route(s.route):s.kind==='offer'?tx("Đề nghị: {0}",{0:route(s.route)}):`${s.known?percent(s.low):percent(s.low).slice(0,-1)+'…'+percent(s.high)} · ${tx(s.name)}`;
 const openLane=(lane,span)=>lane==='leases'?open('fleet-studio',{plane:span.plane,tab:'details'}):go(LANES[lane][1]);
 return <div className="strategy-board">
  <section className="horizon" aria-labelledby="horizon-title">
   <header><div><h3 id="horizon-title">{tx("14 ngày tới")}</h3><p>{tx("Nhìn trước để chọn lúc mở rộng và lúc giữ tiền.")}</p></div><div className="horizon-total"><strong className={total<0?'negative':''}>{money(total)}</strong><span>{tx("lãi khai thác dự báo {0} ngày",{0:known.length})}</span></div></header>
   <div className="horizon-grid" style={{'--days':HORIZON_DAYS}}>
    <div className="horizon-row horizon-profit"><b>{tx("Lãi mỗi ngày")}</b><div className="horizon-cells" role="list">
     {horizon.days.map((d,i)=>d.profit===null?null:<div role="listitem" key={d.day} className={'horizon-bar'+(d.profit<0?' loss':'')} style={{gridColumn:i+1}} aria-label={tx("Ngày {0}: {1}",{0:d.day,1:money(d.profit)})} title={tx("Ngày {0}: {1}",{0:d.day,1:money(d.profit)})}><span>{compact(d.profit)}</span><i style={{height:Math.max(3,Math.abs(d.profit)/peak*72)}}/></div>)}
     {known.length<HORIZON_DAYS&&<p className="horizon-unknown" style={{gridColumn:`${known.length+1}/-1`}}>{tx("Ngoài tầm dự báo")}</p>}
    </div></div>
    <div className="horizon-row horizon-days"><b>{tx("Ngày")}</b><div className="horizon-cells">{horizon.days.map((d,i)=><span key={d.day} className={(i===0?'today':'')+((d.day-1)%7===0?' week':'')}><small>{weekday(d.day)}</small>{d.day}</span>)}</div></div>
    {horizon.lanes.map(lane=><div className="horizon-row" key={lane.id}><b>{tx(LANES[lane.id][0])}</b><div className="horizon-cells">{lane.spans.map(s=>{const text=spanText(s),label=tx("{0}, ngày {1}–{2}",{0:text,1:s.start,2:s.end});return <button key={s.key} className={`horizon-span ${s.kind} ${s.phase||''}${s.cutStart?' cut-start':''}${s.cutEnd?' cut-end':''}`} style={{gridColumn:`${s.from-horizon.first+1}/${s.to-horizon.first+2}`}} title={label} aria-label={label} onClick={()=>openLane(lane.id,s)}><span>{text}</span></button>;})}</div></div>)}
   </div>
  </section>
  <div className="board-columns">
   <section className="board-decisions" aria-labelledby="board-decisions-title"><h3 id="board-decisions-title">{tx("Cần bạn quyết")}</h3>
    {priorities.length?<ol>{priorities.map(p=><Priority key={p.id+(p.key||'')} {...{p,tx,number,route,act,busy,go,Button}}/>)}</ol>:<p className="board-clear">{tx("Không có gì gấp. Chạy tiếp hoặc thử một phương án mở rộng mới.")}</p>}
   </section>
   <div className="board-side">
    {split&&<section className="board-card" aria-labelledby="board-share-title"><h3 id="board-share-title">{tx("Thị phần hôm nay")}</h3><p className="board-figure">{split.flying?Math.round(split.player/split.flying*100):0}%<small>{tx("số khách chọn bay trên các tuyến của bạn")}</small></p><ShareBar split={split} tx={tx} number={number}/><Button onClick={()=>go('competition')}>{tx("Thử chiến thuật giá vé")}</Button></section>}
    <section className="board-card" aria-labelledby="board-goals-title"><h3 id="board-goals-title">{tx("Chiến dịch")}</h3><Ladder goals={goals} tx={tx} number={number}/><Button onClick={()=>go('campaign')}>{tx("Xem mục tiêu và thành tựu")}</Button></section>
   </div>
  </div>
 </div>;
}

/** One stacked bar for a market split. Values are always written out, so colour is never the only cue. */
export function ShareBar({split,tx,number}){
 const parts=[['player','Hãng bạn'],['swift','SWIFT'],['aurelia','AURELIA'],['outside','Chọn không bay']];
 return <div className="share-split"><div className="share-track" aria-hidden="true">{parts.map(([id])=>split[id]>0&&<i key={id} className={id} style={{flexGrow:split[id]}}/>)}</div><dl>{parts.map(([id,label])=><div key={id}><dt><i className={id} aria-hidden="true"/>{tx(label)}</dt><dd>{number(split[id])}</dd></div>)}</dl></div>;
}

function Ladder({goals,tx,number}){
 const current=goals.find(g=>!g.claimed);
 return <><ol className="goal-ladder">{goals.map((g,i)=><li key={g.id} className={g.claimed?'done':g===current?'current':''} title={tx(g.name)}><span className="sr-only">{tx(g.name)}</span><i aria-hidden="true">{g.claimed?'✓':i+1}</i></li>)}</ol>
  {current?<p className="goal-now"><b>{tx(current.name)}</b><span>{number(Math.min(current.value,current.target))} / {number(current.target)}</span><progress aria-label={tx(current.name)} value={Math.min(current.value,current.target)} max={current.target}/></p>:<p className="goal-now"><b>{tx("Chiến dịch hoàn tất")}</b></p>}</>;
}

function Priority({p,tx,number,route,act,busy,go,Button}){
 const row={
  recovery:()=>({Icon:Lifebuoy,title:tx("{0} chặng có nguy cơ huỷ trong 7 ngày",{0:p.cancelled}),detail:tx("Đổi máy bay, dời giờ hoặc thuê thay thế trước khi khách bị ảnh hưởng."),label:tx("Cứu chuyến"),run:()=>go('recovery')}),
  'contract-behind':()=>({Icon:Handshake,title:tx("Hợp đồng {0} đang hụt khách",{0:route(p.route)}),detail:tx("Dự kiến chở {0}, cần {1} trước hết ngày {2}. Phạt {3} nếu không đạt.",{0:number(p.delivered),1:number(p.target),2:p.end,3:money(p.penalty)}),label:tx("Xem hợp đồng"),run:()=>go('contracts')}),
  reward:()=>({Icon:Flag,title:tx("Đã đạt mục tiêu: {0}",{0:tx(p.name)}),detail:tx("Nhận thưởng để mở chương tiếp theo."),label:tx("Nhận {0}",{0:money(p.reward)}),run:()=>act({type:'campaign-claim',id:p.goal}),primary:true}),
  offers:()=>({Icon:Handshake,title:tx("{0} đề nghị hợp đồng đang mở",{0:p.count}),detail:tx("Hạn nhận: hết ngày {0}.",{0:p.until}),label:tx("Xem đề nghị"),run:()=>go('contracts')}),
  event:()=>({Icon:EVENT_ICONS[p.kind],title:p.active?tx("{0}, đến hết ngày {1}",{0:tx(p.name),1:p.end}):tx("{0} bắt đầu ngày {1}",{0:tx(p.name),1:p.start}),detail:tx(EVENT_ADVICE[p.kind]),label:tx("Xem thị trường"),run:()=>go('market')}),
  phase:()=>({Icon:ChartLineUp,title:tx("Kinh tế chuyển sang {0} từ ngày {1}",{0:tx(p.name),1:p.start}),detail:tx("Chỉnh quy mô đội bay và giá vé trước khi giai đoạn mới bắt đầu."),label:tx("Xem thị trường"),run:()=>go('market')}),
  rivals:()=>({Icon:Sword,title:tx("Hãng bạn chưa có đối thủ"),detail:tx("Bật hai hãng AI để tranh khách bằng giá và tiện nghi."),label:tx("Xem đối thủ"),run:()=>go('competition')})
 }[p.id]();
 return <li className={'decision-row '+p.tone}><span className="decision-icon" aria-hidden="true"><row.Icon size={22} weight="fill"/></span><div><b>{row.title}</b><p>{row.detail}</p></div><Button primary={row.primary} disabled={busy} onClick={row.run}>{row.label}{!row.primary&&<ArrowRight size={16}/>}</Button></li>;
}
