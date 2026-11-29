import React from 'react';
import {CheckCircle,Circle,Flag} from '@phosphor-icons/react';
import {useI18n} from './i18n.jsx';
import {chapterStatus} from './chapters.js';
import {typesFor} from './game.js';
import {requiredTier} from './valuation.js';

export function ChapterCard({game}){
 const {t:tx}=useI18n(),types=typesFor(game),c=chapterStatus(game,types);
 const unlocks=c.next&&game.gameplay?.unlocks?Object.values(types).filter(t=>requiredTier(t)===c.next).map(t=>t.name):[];
 return <section className="chapter-card" aria-label={tx("Chương hiện tại")}>
  <div className="chapter-head"><span className="chapter-number">{c.number}</span><div><small>{tx("Chương {0}/{1}",{0:c.number,1:c.total})}</small><h2>{tx(c.name)}</h2><p>{tx(c.story)}</p></div></div>
  <ul className="chapter-goals">{c.goals.map(g=><li key={g.id} className={g.done?'done':''}>{g.tier?<Flag size={20} weight="fill"/>:g.done?<CheckCircle size={20} weight="fill"/>:<Circle size={20}/>}<span>{g.tier?tx("Đạt bậc {0}",{0:tx(g.label)}):tx(g.label)}</span>{g.tier&&<i className="chapter-meter"><b style={{width:Math.round(g.progress*100)+'%'}}/></i>}</li>)}</ul>
  {unlocks.length>0&&<p className="chapter-unlock">{tx("Phần thưởng chương: mở khóa {0}",{0:unlocks.slice(0,4).join(', ')+(unlocks.length>4?'…':'')})}</p>}
 </section>;
}
