import React from 'react';
import {useI18n} from './i18n.jsx';
import {SHORT_DAYS,money} from './game.js';

const REASONS={
 done:['Đã chạy đủ số ngày.','Không có việc gì cần bạn xử lý trên đường đi.'],
 tier:['Hãng vừa thăng hạng!','Mẫu máy bay mới có thể đã mở khóa.','market','Xem máy bay mới'],
 decision:['Có một quyết định đang chờ bạn.','Lựa chọn chỉ có hiệu lực trong hôm nay.','home','Xem quyết định'],
 cash:['Tiền mặt không đủ cho ngày tiếp theo.','Bổ sung vốn hoặc giảm chi phí trước khi chạy tiếp.','finance','Quản lý vốn & tài chính'],
 alert:['Có cảnh báo khẩn mới.','','notifications','Xem cảnh báo vận hành'],
 cancelled:['Ngày tới có thêm chặng nguy cơ huỷ.','Kiểm tra nguyên nhân trước khi chạy tiếp.','recovery','Xem phương án cứu chuyến'],
 delivery:['Máy bay mới vừa về đội.','Xếp giờ bay để máy bay bắt đầu sinh doanh thu.','planner','Xem phương án xếp lịch'],
 returned:['Một máy bay thuê vừa được trả.','Kiểm tra lại lịch bay của đội.','planner','Xem lịch bay'],
 loss:['Ngày vừa rồi bị lỗ.','Xem nguyên nhân trước khi chạy tiếp.','finance','Giải thích lãi/lỗ'],
 error:['Không chạy tiếp được.','','planner','Kiểm tra lịch bay'],
};
/** Result of running several days at once: the total, each day, and why it stopped. */
export function RunSummary({game,run,Button,open,onHome,onAgain}){
 const {t:tx,number,airportMessage}=useI18n(),{reports,stop}=run,total=reports.reduce((n,r)=>n+r.profit,0),peak=Math.max(1,...reports.map(r=>Math.abs(r.profit)));
 const [title,text,target,action]=REASONS[stop.kind]||REASONS.done;
 const go={home:onHome,market:()=>open('market'),finance:()=>open('hq',{section:'finance'}),notifications:()=>open('notifications'),recovery:()=>open('gameplay',{section:'recovery'}),planner:()=>open('planner')}[target];
 return <div className="run-summary"><div className="report-hero"><small>{tx("{0} NGÀY ĐÃ HOÀN TẤT",{0:reports.length})}</small><strong className={total<0?'negative':''}>{money(total)}</strong><p>{tx("{0} hành khách · {1} chặng",{0:number(reports.reduce((n,r)=>n+r.pax,0)),1:reports.reduce((n,r)=>n+r.flights,0)})}</p></div>
  <ol className="run-days">{reports.map(r=><li key={r.day}><span>{tx(SHORT_DAYS[(r.day-1)%7])}<small>{tx("Ngày {0}",{0:r.day})}</small></span><i aria-hidden="true"><b className={r.profit<0?'loss':''} style={{width:Math.max(2,Math.abs(r.profit)/peak*100)+'%'}}/></i><strong className={r.profit<0?'negative':''}>{money(r.profit)}</strong></li>)}</ol>
  <div className={'run-stop '+stop.kind} role="status"><b>{tx(title)}</b><p>{stop.detail?airportMessage(game,stop.detail):tx(text)}</p></div>
  <div className="modal-actions">{go&&<Button primary data-initial onClick={go}>{tx(action)}</Button>}<Button primary={!go} onClick={onAgain}>{tx("Chạy tiếp")}</Button><Button onClick={onHome}>{tx("Về Trụ sở")}</Button></div></div>;
}
