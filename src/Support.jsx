import React,{useRef} from 'react';
import {GasPump,X} from '@phosphor-icons/react';
import {useI18n} from './i18n.jsx';

const ASSETS=import.meta.env.BASE_URL+'assets/';
/** "Fuel my next build": a quiet trigger plus a dialog with the two voluntary-support QR codes (Ko-fi, ShopeePay). */
export function SupportButton({className='support-pill'}){
 const {t:tx}=useI18n(),dialog=useRef(null);
 return <>
  <button type="button" className={className} aria-label={tx("Tiếp sức cho dự án mới")} title={tx("Tiếp sức cho dự án mới")} aria-haspopup="dialog" onClick={()=>dialog.current?.showModal()}><GasPump size={18} weight="fill"/><span>{tx("Tiếp sức cho dự án mới")}</span></button>
  <dialog ref={dialog} className="support-dialog" aria-labelledby="support-title" onClick={e=>e.target===dialog.current&&dialog.current.close()}>
   <div className="support-shell">
    <button type="button" className="support-close" aria-label={tx("Đóng")} onClick={()=>dialog.current?.close()}><X size={20}/></button>
    <h2 id="support-title">{tx("Bạn thấy game hay? Tiếp sức cho dự án mới.")}</h2>
    <p>{tx("Góp phần trang trải chi phí AI và hosting để tôi tiếp tục phát triển JetRise.")}</p>
    <div className="support-options">
     <figure><figcaption>{tx("Quốc tế")} · Ko-fi</figcaption><img src={ASSETS+'support-kofi.png'} width="400" height="400" loading="lazy" alt={tx("Mã QR ủng hộ qua Ko-fi")}/></figure>
     <figure><figcaption>{tx("Việt Nam")} · ShopeePay</figcaption><img src={ASSETS+'support-shopeepay.jpg'} width="480" height="480" loading="lazy" alt={tx("Mã QR ShopeePay để ủng hộ tự nguyện")}/></figure>
    </div>
   </div>
  </dialog>
 </>;
}
