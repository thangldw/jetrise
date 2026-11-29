import React,{useId} from 'react';
import {liveryStyle} from './liveries.js';
import {silhouetteClass} from './fleet-display.js';

// Side view sized by cabin: regional, narrowbody, widebody or double-deck, tail and cheatline in the livery colour.
const SHAPES = {
  regional: {len: .8, h: .86, engines: 1, deck: 1},
  narrow: {len: .9, h: 1, engines: 1, deck: 1},
  wide: {len: 1, h: 1.18, engines: 2, deck: 1},
  super: {len: 1, h: 1.4, engines: 2, deck: 2},
};

export function AircraftSilhouette({type, livery = 0, brand, title}) {
  const kind = silhouetteClass(type.seats), s = SHAPES[kind], color = liveryStyle(livery, brand).color, id = useId().replace(/:/g, '');
  const windows = Array.from({length: Math.round(24 * s.len)}, (_, i) => 56 + i * 5.7);
  return <svg className={'aircraft-silhouette sil-' + kind} viewBox="0 0 240 80" role="img" aria-label={title}>
    <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff"/><stop offset=".6" stopColor="#f3f5f9"/><stop offset="1" stopColor="#c7cfdc"/></linearGradient></defs>
    <g transform={`translate(${120 * (1 - s.len)} ${44 * (1 - s.h)}) scale(${s.len} ${s.h})`}>
      <path d="M60 33L26 5L13 5L22 34Z" fill={color} stroke="#14213D" strokeWidth="1.4" strokeLinejoin="round"/>
      <path d="M18 42C17 37 22 34 32 33.5L192 32C212 32 228 37 234 45C230 52 216 55 198 55L42 55C28 55 19 50 18 42Z" fill={`url(#${id})`} stroke="#14213D" strokeWidth="1.5"/>
      <path d="M14 40L2 36L5 41L30 43Z" fill="#dfe5ee" stroke="#14213D" strokeWidth="1.1" strokeLinejoin="round"/>
      <path d="M42 50.5L204 49" stroke={color} strokeWidth="2.6"/>
      {Array.from({length: s.deck}, (_, d) => <g key={d} fill="#2a3a5c">{windows.map(x => <rect key={x} x={x + d * 30} y={39.5 - d * 6} width="3" height="3.4" rx="1.2"/>)}</g>)}
      <path d="M213 37.5Q224 39 228 43L215 43Z" fill="#14213D"/>
      <path d="M92 50L150 50L160 53L100 54Z" fill="#9aa6ba" stroke="#14213D" strokeWidth="1.1" strokeLinejoin="round"/>
      {Array.from({length: s.engines}, (_, i) => <g key={i} transform={`translate(${-i * 26} ${i * -2})`} opacity={i ? .85 : 1}>
        <path d="M112 56C112 53 116 51.5 122 51.5L140 51.5C145 51.5 147 54 147 57.5C147 61 145 63.5 140 63.5L122 63.5C116 63.5 112 61 112 58Z" fill="#e6eaf1" stroke="#14213D" strokeWidth="1.3"/>
        <ellipse cx="144.5" cy="57.5" rx="2.4" ry="5" fill="#14213D"/></g>)}
    </g>
  </svg>;
}
