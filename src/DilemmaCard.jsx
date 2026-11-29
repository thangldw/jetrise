import React from 'react';
import {Lightning} from '@phosphor-icons/react';
import {useI18n} from './i18n.jsx';
import {dilemmaFor} from './dilemmas.js';

export function DilemmaCard({game,act,money}){
 const {t:tx}=useI18n(),d=dilemmaFor(game);if(!d)return null;
 const effect=o=>[o.amount?(o.amount>0?'+':'−')+money(Math.abs(o.amount)):null,o.wearAll?tx("hao mòn cả đội {0}%",{0:(o.wearAll>0?'+':'')+o.wearAll}):null,o.wearOne?tx("1 máy bay hao mòn +{0}%",{0:o.wearOne}):null,o.boost?tx("nhu cầu {0}% trong {1} ngày",{0:(o.boost.factor>1?'+':'−')+Math.round(Math.abs(o.boost.factor-1)*100),1:o.boost.days}):null].filter(Boolean).join(' · ')||tx("Không thay đổi");
 return <section className="dilemma-card" aria-labelledby="dilemma-title"><span className="dilemma-icon"><Lightning size={28} weight="fill"/></span>
  <div className="dilemma-body"><small>{tx("Quyết định hôm nay")}</small><h2 id="dilemma-title">{tx(d.title)}</h2><p>{tx(d.text)}</p></div>
  <div className="dilemma-options">{d.options.map(o=><button key={o.key} className={'dilemma-option '+o.key} onClick={()=>act({type:'dilemma',id:d.id,option:o.key})}><b>{tx(o.label)}</b><small>{effect(o)}</small></button>)}</div></section>;
}
