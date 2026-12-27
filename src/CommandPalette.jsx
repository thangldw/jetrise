import React,{useEffect,useId,useMemo,useRef,useState} from 'react';
import {MagnifyingGlass} from '@phosphor-icons/react';
import {useI18n} from './i18n.jsx';
import {searchCommands} from './commands.js';

/** Jump-to-anything dialog. `commands` are ready to run; `lookup(query)` adds results too numerous to list up front. */
export function CommandPalette({commands,lookup,onClose}){
 const {t:tx}=useI18n(),dialog=useRef(null),input=useRef(null),back=useRef(null),id=useId(),[query,setQuery]=useState(''),[at,setAt]=useState(0);
 const results=useMemo(()=>[...searchCommands(commands,query),...(query.trim().length>1?lookup(query.trim()):[])].slice(0,12),[commands,lookup,query]);
 useEffect(()=>{back.current=document.activeElement;const d=dialog.current;d.showModal();input.current.focus();return()=>{if(d.open)d.close();if(back.current?.isConnected)back.current.focus();};},[]);
 useEffect(()=>{document.getElementById(id+at)?.scrollIntoView({block:'nearest'});},[at]);
 const run=c=>{if(!c)return;onClose();c.run();};
 const key=e=>{if(e.nativeEvent.isComposing)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();setAt(n=>results.length?(n+(e.key==='ArrowDown'?1:-1)+results.length)%results.length:0);}else if(e.key==='Enter'){e.preventDefault();run(results[at]);}};
 return <dialog ref={dialog} className="command-palette" aria-label={tx("Tìm nhanh")} onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>e.target===dialog.current&&onClose()}><div className="palette-box">
  <label className="palette-input"><MagnifyingGlass size={22} aria-hidden="true"/><input ref={input} role="combobox" aria-expanded="true" aria-controls={id+'list'} aria-activedescendant={results.length?id+at:undefined} aria-label={tx("Tìm nhanh")} placeholder={tx("Tìm máy bay, tuyến, sân bay hoặc công cụ…")} value={query} onChange={e=>{setQuery(e.target.value);setAt(0);}} onKeyDown={key} autoComplete="off" spellCheck="false"/><kbd>Esc</kbd></label>
  <ul id={id+'list'} role="listbox" aria-label={tx("Kết quả")}>{results.map((c,i)=><li key={c.id} id={id+i} role="option" aria-selected={i===at} onPointerMove={()=>setAt(i)} onClick={()=>run(c)}><c.icon size={21} weight="duotone" aria-hidden="true"/><span><b>{c.label}</b></span><small>{c.group}</small></li>)}</ul>
  {!results.length&&<p className="palette-empty">{tx("Không tìm thấy. Thử tên thành phố, mã IATA hoặc mã máy bay.")}</p>}
 </div></dialog>;
}
