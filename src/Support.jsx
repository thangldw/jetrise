import React,{useEffect,useRef,useState} from 'react';
import {X} from '@phosphor-icons/react';
import {useI18n} from './i18n.jsx';

const ASSETS=import.meta.env.BASE_URL+'assets/',KOFI_URL='https://ko-fi.com/thangldw';
const LAST_PROMPT='thangldw-support:last-prompt-day',MUTED='thangldw-support:prompt-muted';
const openers=new Set();
const read=key=>{try{return localStorage.getItem(key);}catch{return null;}};
const write=(key,value)=>{try{localStorage.setItem(key,value);}catch{}};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
/** After a milestone, open the support dialog at most once a day, unless the player asked not to be reminded. No analytics. */
export function promptSupport(){
 if(read(MUTED)==='1'||read(LAST_PROMPT)===today()||document.visibilityState==='hidden'||document.querySelector('dialog[open],[role="dialog"][aria-modal="true"]'))return false;
 const open=openers.values().next().value;
 if(!open)return false;
 write(LAST_PROMPT,today());open();return true;
}
const Cup=()=><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 10h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 11.5h1.5a2.7 2.7 0 0 1 0 5.5H17"/><path className="steam" d="M8.5 7c-1.2-1.4 1.2-2.4 0-4M12.5 7c-1.2-1.4 1.2-2.4 0-4"/></svg>;
/** A coffee cup that opens the voluntary support options, one at a time, starting with the one that suits the language: the same dialog as on the author's site. */
export function SupportButton({className='support-cup'}){
 const {t:tx,language}=useI18n(),dialog=useRef(null),[prompted,setPrompted]=useState(false),[picked,setPicked]=useState(null);
 const way=picked||(language==='vi'?'vietnam':'world'),title=tx("Mời tôi ly cà phê");
 useEffect(()=>{const open=()=>{setPrompted(true);dialog.current?.showModal();};openers.add(open);return()=>openers.delete(open);},[]);
 const close=()=>dialog.current?.close();
 return <>
  <button type="button" className={className} aria-label={title} title={title} aria-haspopup="dialog" onClick={()=>{setPrompted(false);dialog.current?.showModal();}}><Cup/></button>
  <dialog ref={dialog} className="support-dialog" aria-label={title} onClick={e=>e.target===dialog.current&&close()} onClose={()=>setPicked(null)}>
   <div className="support-shell">
    <button type="button" className="support-close" aria-label={tx("Đóng")} onClick={close}><X size={20}/></button>
    {prompted&&<p className="support-kicker">{tx("Làm tốt lắm!")}</p>}
    <h2>{title}</h2>
    <p>{tx("JetRise miễn phí. Ly cà phê của bạn giúp tôi trả chi phí AI và máy chủ.")}</p>
    <div className="support-ways" role="group" aria-label={title}>{[['vietnam',"Việt Nam"],['world',"Quốc tế"]].map(([key,label])=><button key={key} type="button" aria-pressed={way===key} onClick={()=>setPicked(key)}>{tx(label)}</button>)}</div>
    <section hidden={way!=='vietnam'}><img src={ASSETS+'support-shopeepay.jpg'} width="480" height="480" loading="lazy" alt={tx("Mã VietQR chuyển khoản để ủng hộ tự nguyện")}/><p>{tx("Quét bằng app ngân hàng bất kỳ hoặc ShopeePay.")}</p><a className="support-go" href={ASSETS+'support-shopeepay.jpg'} download="thangldw-support-vietqr.jpg">{tx("Lưu ảnh QR")}</a></section>
    <section hidden={way!=='world'}><img className="support-kofi" src={ASSETS+'support-kofi.png'} width="400" height="400" loading="lazy" alt={tx("Mã QR ủng hộ qua Ko-fi")}/><p>{tx("Ủng hộ từ nước ngoài qua Ko-fi.")}</p><a className="support-go" href={KOFI_URL} target="_blank" rel="noopener noreferrer">{tx("Mở Ko-fi")}</a></section>
    <p className="support-thanks">{tx("Bao nhiêu cũng quý. Cảm ơn bạn!")}</p>
    {prompted&&<button type="button" className="support-mute" onClick={()=>{write(MUTED,'1');close();}}>{tx("Không nhắc lại")}</button>}
   </div>
  </dialog>
 </>;
}
