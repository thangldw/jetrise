import React,{useEffect,useRef,useState} from 'react';
import {GasPump,X} from '@phosphor-icons/react';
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
/** "Fuel my next build": a quiet trigger plus a dialog with the two voluntary-support QR codes (Ko-fi, ShopeePay). */
export function SupportButton({className='support-pill'}){
 const {t:tx}=useI18n(),dialog=useRef(null),[prompted,setPrompted]=useState(false);
 useEffect(()=>{const open=()=>{setPrompted(true);dialog.current?.showModal();};openers.add(open);return()=>openers.delete(open);},[]);
 const close=()=>dialog.current?.close();
 return <>
  <button type="button" className={className} aria-label={tx("Tiếp sức cho dự án mới")} title={tx("Tiếp sức cho dự án mới")} aria-haspopup="dialog" onClick={()=>{setPrompted(false);dialog.current?.showModal();}}><GasPump size={18} weight="fill"/><span>{tx("Tiếp sức cho dự án mới")}</span></button>
  <dialog ref={dialog} className="support-dialog" aria-labelledby="support-title" onClick={e=>e.target===dialog.current&&close()}>
   <div className="support-shell">
    <button type="button" className="support-close" aria-label={tx("Đóng")} onClick={close}><X size={20}/></button>
    {prompted&&<p className="support-kicker">{tx("Làm tốt lắm!")}</p>}
    <h2 id="support-title">{tx("Bạn thấy game hay? Tiếp sức cho dự án mới.")}</h2>
    <p>{tx("Góp phần trang trải chi phí AI và hosting để tôi tiếp tục phát triển JetRise.")}</p>
    <div className="support-options">
     <figure className="support-kofi"><figcaption>{tx("Quốc tế")} · Ko-fi</figcaption><img src={ASSETS+'support-kofi.png'} width="400" height="400" loading="lazy" alt={tx("Mã QR ủng hộ qua Ko-fi")}/><a className="support-kofi-link" href={KOFI_URL} target="_blank" rel="noopener noreferrer">{tx("Ủng hộ qua Ko-fi")}</a></figure>
     <figure><figcaption>{tx("Việt Nam")} · ShopeePay</figcaption><img src={ASSETS+'support-shopeepay.jpg'} width="480" height="480" loading="lazy" alt={tx("Mã QR ShopeePay để ủng hộ tự nguyện")}/><a className="support-save-qr" href={ASSETS+'support-shopeepay.jpg'} download="thangldw-support-shopeepay.jpg">{tx("Lưu ảnh QR")}</a></figure>
    </div>
    {prompted&&<button type="button" className="support-mute" onClick={()=>{write(MUTED,'1');close();}}>{tx("Không nhắc lại")}</button>}
   </div>
  </dialog>
 </>;
}
