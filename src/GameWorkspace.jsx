import {useI18n} from './i18n.jsx';
import React,{useMemo,useState} from 'react';
import {AirplaneTilt,ArrowRight,FastForward,Play,CheckCircle,CalendarDots,Graph,WarningCircle,Wrench,Plus,CurrencyCircleDollar,UsersThree,Gauge,BellRinging,Scales,ChartBar} from '@phosphor-icons/react';
import {fleetCapacity,context,typesFor,routesFor,Engine,DAYS,time,money,number,forecast,routeInfo} from './game.js';
import {operationsOutlook} from './operations.js';
import {aircraftUnavailable} from './fleet.js';

import {Headquarters} from './Headquarters.jsx';
import {RouteOffice} from './RouteOffice.jsx';
import {FleetOverview} from './FleetOverview.jsx';
import {FleetStudio} from './FleetStudio.jsx';
import {ScheduleOffice} from './ScheduleOffice.jsx';
import {GameplayOffice} from './GameplayOffice.jsx';
import {GeoNetwork} from './GeoNetwork.jsx';
import {PerformanceTrend} from './PerformanceTrend.jsx';
import {AirlineStanding} from './AirlineStanding.jsx';
import {AircraftSilhouette} from './AircraftSilhouette.jsx';
import {DilemmaCard} from './DilemmaCard.jsx';
import {ChapterCard} from './ChapterCard.jsx';
import {RivalNews} from './RivalNews.jsx';
import {AircraftUtilization} from './AircraftUtilization.jsx';
import {AircraftProfitability} from './AircraftProfitability.jsx';
import {AirlineHero} from './AirlineHero.jsx';
import {MAX_RUN_DAYS} from './fast-forward.js';

export const WORKSPACE_COPY={
 home:['Trụ sở','Điều hành hôm nay','Kiểm tra vận hành, phân bổ nguồn lực và quyết định bước tiếp theo.'],
 fleet:['Đội bay','Mỗi máy bay, một kế hoạch','Theo dõi hiệu suất, chuẩn bị cabin và giữ đội bay sẵn sàng.'],
 network:['Mạng bay','Chọn đúng thị trường','Xem mạng hiện tại, so sánh cơ hội và mở tuyến phù hợp.'],
 schedule:['Lịch bay','Biến kế hoạch thành chuyến bay','Sắp xếp 168 giờ khai thác, bảo dưỡng và các khoảng trống.'],
 strategy:['Phòng chiến lược','Định hình lợi thế của hãng','Cạnh tranh, hợp đồng, biến động thị trường và chiến dịch phát triển.']
};

export function DayBrief({game,Button,open,onRun,busy}){
 const {t:tx,locale,number}=useI18n();
 const [error,setError]=useState(''),o=useMemo(()=>operationsOutlook(game),[game]),r=o.report,short=game.cash<o.reserve,run=async days=>{const result=await onRun(days);setError(result?.error||'');};
 return <div className="day-brief"><p>{tx("Chốt khai thác ngày {0}, rồi chuyển sang ngày {1}. Đây là dự báo theo lịch và điều kiện hiện tại.",{0:tx(game.day),1:tx(game.day+1)})}</p><div className="workspace-metrics"><Metric label="Chặng dự kiến" value={number(r.flights)}/><Metric label="Khách dự kiến" value={number(r.pax)}/><Metric label="Lợi nhuận sau quản trị" value={money(r.profit)}/><Metric label="Tiền sau khi chốt" value={money(o.cashAfter)}/></div>{r.cancelled>0&&<p className="decision-alert"><WarningCircle size={20}/>{tx("{0} chặng có nguy cơ huỷ. Xem nguyên nhân và phương án cứu chuyến trước khi chốt.",{0:tx(r.cancelled)})}</p>}{short&&<p className="decision-alert">{tx("Cần {0} sẵn có, hiện có {1}. Bổ sung vốn hoặc giảm chi phí trước khi chạy ngày.",{0:tx(money(o.reserve)),1:tx(money(game.cash))})}</p>}{r.advanceLiability!==undefined&&<p className="micro">{tx("Bán vé trước khi chốt hôm nay: thu {0}{1} · vé đã bán chờ bay sau chốt {2}.",{0:tx(money(r.advanceSales||0)),1:r.advanceRefund?tx(" · hoàn {0}",{0:money(r.advanceRefund)}):'',2:tx(money(r.advanceLiability))})}</p>}<p className="micro">{tx("Tiền và lợi nhuận khác nhau do hàng tồn kho, gốc vay và chi phí đã thanh toán. Sự cố mới có thể làm kết quả thay đổi.")}</p><p className="form-error" role="status">{tx(error)}</p><div className="modal-actions"><Button data-initial onClick={()=>open('planner')}>{tx("Kiểm tra lịch bay")}</Button><Button onClick={()=>open('notifications')}>{tx("Xem cảnh báo vận hành")}</Button>{r.cancelled>0&&<Button onClick={()=>open('gameplay',{section:'recovery'})}>{tx("Xem phương án cứu chuyến")}</Button>}<>{short&&<Button onClick={()=>open('hq',{section:'finance'})}>{tx("Quản lý vốn & tài chính")}</Button>}</></div><div className="run-choices"><button className="run-choice primary" disabled={busy||short} onClick={()=>run(1)}><Play size={24} weight="fill"/><span><b>{busy?tx("Đang chốt ngày…"):tx("Chạy 1 ngày")}</b><small>{tx("Xem từng chuyến bay diễn ra trên bản đồ.")}</small></span></button><button className="run-choice" disabled={busy||short} onClick={()=>run(MAX_RUN_DAYS)}><FastForward size={24} weight="fill"/><span><b>{tx("Chạy đến khi có việc")}</b><small>{tx("Tối đa {0} ngày. Tự dừng khi có quyết định, cảnh báo mới, máy bay về đội hoặc ngày lỗ.",{0:MAX_RUN_DAYS})}</small></span></button></div></div>;
}
function Metric({label,value,detail,icon:Icon}){
 const {t:tx,locale,number}=useI18n();return <div>{Icon&&<Icon className="metric-icon" size={26} weight="duotone"/>}<span>{tx(label)}</span><strong>{tx(value)}</strong>{detail&&<small>{tx(detail)}</small>}</div>;}
function CommandOverview({game,Button,open,setRoute,navigate,act}){
 const {t:tx,locale,number}=useI18n();
 const o=useMemo(()=>operationsOutlook(game),[game]),r=o.report,routes=useMemo(()=>routesFor(game),[game]),utilization=game.fleet.reduce((n,p)=>n+Engine.utilization(context(game),game.tycoon,p.id),0)/Math.max(1,game.fleet.length);
 const tasks=[
  ...(r.cancelled?[{title:`Xử lý ${r.cancelled} chặng có nguy cơ huỷ`,detail:'Kiểm tra sự cố, bảo dưỡng và khả năng thay máy bay.',icon:WarningCircle,run:()=>open('gameplay',{section:'recovery'}),warning:true}]:[]),
  ...(!game.openedRoutes.length?[{title:'Mở đường bay đầu tiên',detail:'Xem tuyến gợi ý theo hub, tầm bay và ngân sách.',icon:Graph,run:()=>open('routes',{section:'create'})}]:[]),
  ...(o.idle.length?[{title:`Đưa ${o.idle.length} máy bay vào lịch`,detail:'Xem phương án phân bổ giờ bay trước khi áp dụng.',icon:CalendarDots,run:()=>open('planner')}]:[]),
  ...(game.openedRoutes.length?[{title:'Chuẩn bị mạng bay tiếp theo',detail:'So sánh phí mở tuyến, khách và lợi nhuận dự kiến.',icon:Graph,run:()=>open('routes',{section:'create'})}]:[]),
  {title:'Kiểm tra chiến lược tăng trưởng',detail:'Cạnh tranh, hợp đồng và mục tiêu của hãng.',icon:AirplaneTilt,run:()=>open('gameplay',{section:'board'})}
 ].slice(0,4);
 // First-run checklist: derived from live state only, nothing persisted. Hidden once a day has been settled.
 const setup=[
  {title:'Lập hãng & nhận đội bay',done:true},
  {title:'Mở tuyến đầu tiên',done:game.openedRoutes.length>0,detail:'Chọn tuyến trong tầm bay từ hub.',action:'Mở tuyến',run:()=>open('routes',{section:'create'})},
  {title:`Xếp lịch cho ${game.fleet.length} máy bay`,done:!o.idle.length,detail:'Máy bay chưa có giờ bay thì không có doanh thu.',action:'Xem phương án xếp lịch',run:()=>open('planner')},
  {title:'Chạy ngày khai thác đầu tiên',done:game.tycoon.history.length>0,detail:'Xem dự báo rồi chốt ngày.',action:'Kiểm tra & chạy ngày',run:()=>open('day-brief')}
 ],next=setup.find(t=>!t.done),doneCount=setup.filter(t=>t.done).length;
 const started=game.tycoon.history.length>0;
 return <div className="hq-overview"><AirlineHero {...{game,routes,utilization,open,navigate,setRoute}} outlook={o}/>{!started&&<section className="setup-checklist" aria-labelledby="setup-checklist-title"><div className="setup-checklist-head"><h2 id="setup-checklist-title">{tx("Sẵn sàng cất cánh")}</h2><span>{tx("{0}/{1} bước",{0:tx(doneCount),1:tx(setup.length)})}</span></div><progress max={setup.length} value={doneCount} aria-label={tx("Tiến độ chuẩn bị khai thác")}/><ol>{setup.map(t=><li key={t.title} className={t.done?'done':t===next?'current':''}><span className="setup-mark" aria-hidden="true">{t.done&&<CheckCircle size={22} weight="fill"/>}</span><div><b>{tx(t.title)}</b>{t===next&&<small>{tx(t.detail)}</small>}<span className="sr-only">{t.done?tx(" · đã xong"):t===next?tx(" · bước tiếp theo"):''}</span></div>{t===next&&<Button primary onClick={t.run}>{tx(t.action)}</Button>}</li>)}</ol></section>}<DilemmaCard game={game} act={act} money={money}/><div className="command-columns"><div className="command-stack"><section className="workspace-panel"><div className="panel-heading"><h2>{tx("Ưu tiên tiếp theo")}</h2><span>{tx("Dựa trên hãng hiện tại")}</span></div><div className="decision-list">{tasks.map((t,i)=><button key={i} className={t.warning?'attention':''} onClick={t.run}><t.icon size={24}/><span><b>{tx(t.title)}</b><small>{tx(t.detail)}</small></span><ArrowRight size={18}/></button>)}</div></section><AirlineStanding game={game} types={typesFor(game)} money={money}/></div><ChapterCard game={game}/></div><RivalNews game={game} routes={routes} money={money} navigate={navigate}/>{started&&<div className="command-columns results"><PerformanceTrend game={game} money={money}/><section className="workspace-panel"><div className="panel-heading"><h2>{tx("Kết quả gần nhất")}</h2><button className="text-action" onClick={()=>open('hq',{section:'finance'})}>{tx("Giải thích lãi/lỗ ")}<ArrowRight size={15}/></button></div>{game.tycoon.history.length?<div className="result-list">{game.tycoon.history.slice(0,4).map(h=><div key={h.day}><span>{tx("Ngày {0}",{0:tx(h.day)})}<small>{tx("{0} khách · {1} chặng huỷ",{0:tx(number(h.pax)),1:tx(h.cancelled||0)})}</small></span><b className={h.profit<0?'negative':''}>{tx(money(h.profit))}</b></div>)}</div>:<div className="workspace-empty"><CheckCircle size={28}/><h3>{tx("Chưa có ngày khai thác")}</h3><p>{tx("Mở tuyến, xếp lịch và chạy ngày đầu tiên để xem kết quả.")}</p></div>}</section></div>}</div>;
}
export function GameWorkspace({routeTarget,lastProfits,page,section,onSectionChange,game,plane,setPlane,route,setRoute,Button,RangeControl,open,act,navigate,WeeklyGrid,RouteInspector,AircraftMarket}){
 const {t:tx,locale,number,airportLabel}=useI18n();
 const types=typesFor(game),routes=routesFor(game),p=game.fleet.find(p=>p.id===plane)||game.fleet[0],controls={Button,RangeControl};
 if(page==='home')return <Headquarters open={open} game={game} types={types} routes={routes} market={{...context(game),money,forecast}} section={section} onSectionChange={onSectionChange} submit={act} controls={controls} overview={<CommandOverview {...{game,Button,open,setRoute,navigate,act}}/>}/>;
 if(page==='strategy')return <GameplayOffice {...{game,Button,RangeControl,open}} section={section} onSectionChange={onSectionChange} submit={act}/>;
 if(page==='network')return <RouteOffice {...{game,routes,route,controls,money}} section={section} onSectionChange={onSectionChange} routeTarget={routeTarget} info={routeInfo} submit={act} onSelectRoute={setRoute} mapView={game.openedRoutes.length?<div className="network-workspace"><GeoNetwork {...{game,routes,route,setRoute,lastProfits}}/><aside className="network-context" aria-label={tx("Tuyến đang xem")}><RouteInspector {...{game,route,open,act}} plane={p.id} setPlane={setPlane} setRoute={setRoute}/></aside></div>:<div className="workspace-empty"><Graph size={40}/><h2>{tx("Chưa có đường bay để hiển thị")}</h2><p>{tx("Đội bay đã sẵn sàng. Khám phá tuyến phù hợp với hub và tầm bay của bạn.")}</p><Button primary onClick={()=>onSectionChange('create')}>{tx("Tìm đường bay đầu tiên")}</Button></div>}/>;
 if(page==='schedule')return <><nav className="management-tabs" aria-label={tx("Chế độ lịch bay")}>{[['company','Toàn hãng & tối ưu'],['aircraft','Lịch từng máy bay']].map(([id,label])=><button key={id} aria-pressed={section===id} onClick={()=>onSectionChange(id)}>{tx(label)}</button>)}<button onClick={()=>open('gameplay',{section:'recovery'})}>{tx("Cứu chuyến")}</button></nav>{section==='company'?<ScheduleOffice {...{game,routes,context,Engine,DAYS,time,money,Button}} submit={act} onEdit={slot=>open('add',{slot})} onAdd={()=>open('add')} onGap={(id,from)=>{setPlane(id);open('add',{plane:id,from});}} onPlane={id=>open('fleet-studio',{plane:id})} onFind={()=>open('routes',{section:'finder'})}/>:<><div className="workspace-toolbar"><label className="field"><span>{tx("Máy bay trong lịch tuần")}</span><select value={p.id} onChange={e=>setPlane(e.target.value)}>{game.fleet.map(p=><option key={p.id} value={p.id}>{tx(p.id)} · {tx(types[p.type].name)}</option>)}</select></label><Button onClick={()=>open('fleet-studio',{plane:p.id,tab:'maintenance'})} icon={Wrench}>{tx("Lập lịch bảo dưỡng")}</Button><Button onClick={()=>open('routes',{section:'finder'})}>{tx("Tìm tuyến lấp giờ trống")}</Button></div><div className="schedule-kpis"><AircraftUtilization game={game} plane={p.id} compact/><AircraftProfitability game={game} plane={p.id} compact/></div><div className="workspace-week"><WeeklyGrid game={game} plane={p.id} expanded onAdd={()=>open('add')} onSlot={slot=>open('slot',{slot})}/></div></>}</>;
 const detail=!['overview','market'].includes(section);
 return <><nav className="management-tabs" aria-label={tx("Quản lý đội bay")}><button aria-pressed={section==='overview'} onClick={()=>onSectionChange('overview')}>{tx("Đội bay hiện tại · {0}",{0:tx(game.fleet.length)})}</button><button aria-pressed={section==='market'} onClick={()=>onSectionChange('market')}>{tx("Mua / thuê máy bay")}</button>{detail&&<button aria-pressed onClick={()=>onSectionChange('details')}>{tx("{0} · Hồ sơ máy bay",{0:tx(p.id)})}</button>}</nav>{section==='market'?<AircraftMarket game={game} act={act}/>:detail?<><div className="workspace-toolbar"><Button onClick={()=>onSectionChange('overview')}>{tx("← Về đội bay")}</Button><label className="field"><span>{tx("Máy bay đang chỉnh")}</span><select value={p.id} onChange={e=>setPlane(e.target.value)}>{game.fleet.map(p=><option key={p.id} value={p.id}>{tx(p.id)}</option>)}</select></label><Button onClick={()=>open('cabin',{plane:p.id})}>{tx("Chỉnh cấu hình cabin")}</Button></div><FleetStudio key={p.id} {...{game,types,routes,money,controls}} plane={p.id} section={section} onSectionChange={onSectionChange} submit={act}/></>:<FleetOverview {...{game,types,Button,open}} onExpand={()=>onSectionChange('market')}/>}</>;
}
