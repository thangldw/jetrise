import React from 'react';
import {Skull} from '@phosphor-icons/react';
import {useI18n} from './i18n.jsx';
import {insolvent,RESTRUCTURE_SHARE} from './game.js';
import {startingCapital} from './valuation.js';

/** Bankruptcy screen: no flights left and today's fixed costs still exceed cash, so no day can run. */
export function Distress({game,act,open,money}){
 const {t:tx}=useI18n();if(!insolvent(game))return null;
 const again=!game.gameplay?.restructured;
 return <div className="tier-up bankrupt" role="dialog" aria-modal="true" aria-labelledby="bankrupt-title"><div className="tier-card"><span className="tier-medal"><Skull size={54} weight="fill"/></span><small>{tx("Ngày {0}",{0:game.day})}</small><h2 id="bankrupt-title">{tx("Hãng đã phá sản")}</h2>
  <p>{tx("Không còn chuyến bay và tiền mặt không đủ trả chi phí cố định hôm nay.")}</p>
  <div className="bankrupt-actions">{again&&<button className="button primary" onClick={()=>act({type:'restructure'})}>{tx("Tái cấu trúc (+{0})",{0:money(Math.round(startingCapital(game)*RESTRUCTURE_SHARE))})}</button>}<button className="button" onClick={()=>open('reset')}>{tx("Chơi lại từ đầu")}</button></div>
  <p className="bankrupt-note">{again?tx("Nhà đầu tư chỉ cứu hãng một lần."):tx("Hãng đã dùng hết lần tái cấu trúc.")}</p></div></div>;
}
