import React, {useEffect, useRef, useState} from 'react';
import {useI18n} from './i18n.jsx';
import {aircraftWeek, inkOn} from './week-board.js';
import {routeColor} from './route-colors.js';
import {WEEK} from './week-time.js';

const SHORT = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const place = x => ({left: x.from / WEEK * 100 + '%', width: (x.to - x.from) / WEEK * 100 + '%'});
const paint = route => ({'--route': routeColor(route), '--route-ink': inkOn(routeColor(route))});

// Small, decorative version for the fleet cards.
export function WeekStrip({week}) {
  const {t: tx} = useI18n();
  return <div className="week-strip" aria-hidden="true">
    <div className="week-strip-days">{SHORT.map(d => <span key={d}>{tx(d)}</span>)}</div>
    <div className="week-strip-track">{week.services.map((x, i) => <i key={'s' + i} className="service" style={place(x)}/>)}{week.flights.map(x => <i key={x.id + ':' + x.from} style={{...place(x), ...paint(x.route)}}/>)}</div>
  </div>;
}

export function WeekTimeline({game, routes, DAYS, time, durationOf, warningOf, percentOf, onEdit, onGap, onPlane}) {
  const {t: tx, locale, routeLabel} = useI18n();
  const [focus, setFocus] = useState(null), scroller = useRef(null), today = (game.day - 1) % 7;
  const hours = n => new Intl.NumberFormat(locale, {maximumFractionDigits: 1}).format(n);
  const counts = new Map();
  for (const x of game.tycoon.schedules) counts.set(x.route, (counts.get(x.route) || 0) + 1);
  const legend = [...counts].sort((a, b) => b[1] - a[1]), active = counts.has(focus) ? focus : null;
  const clock = at => at === WEEK ? '24:00' : time(at);
  useEffect(() => { const el = scroller.current, board = el?.firstElementChild; if (el && board && el.scrollWidth > el.clientWidth) el.scrollLeft = (board.scrollWidth - 96) * today / 7; }, [today]);
  return <section className="week-timeline" aria-label={tx('Lịch tuần toàn hãng')}>
    {legend.length > 0 && <div className="route-legend" role="group" aria-label={tx('Làm nổi một tuyến')}>{legend.map(([i, n]) => <button key={i} aria-pressed={active === i} title={routeLabel(game, routes[i])} style={paint(i)} onClick={() => setFocus(active === i ? null : i)}><i/>{routes[i].from} ↔ {routes[i].to}<b>{n}</b></button>)}</div>}
    <div className="timeline-scroll" ref={scroller} tabIndex={0} role="region" aria-label={tx('Lịch tuần toàn hãng, cuộn ngang')}>
      <div className="timeline-board">
        <div className="timeline-head"><span/><div>{DAYS.map((d, i) => <b key={d} className={i === today ? 'today' : undefined}>{tx(d)}</b>)}</div></div>
        {game.fleet.map(p => {
          const week = aircraftWeek(p, game.tycoon.schedules, game.day, durationOf);
          return <div className="timeline-row" key={p.id}>
            <button className="timeline-plane" onClick={() => onPlane(p.id)} title={tx('Hồ sơ máy bay')}><b>{p.id}</b><small>{tx('{0} vòng', {0: week.rounds})} · {hours(percentOf(p.id))}%</small></button>
            <div className="timeline-track">
              <span className="timeline-today" style={{left: today / 7 * 100 + '%'}}/>
              {week.gaps.map(g => <button key={'g' + g.from} className={'timeline-gap' + (g.to - g.from >= 24 ? ' long' : '')} style={place(g)} onClick={() => onGap(p.id, Math.ceil(g.from * 4) / 4)} aria-label={tx('Thêm chuyến cho {0} vào {1} giờ trống từ {2} {3}', {0: p.id, 1: hours(g.to - g.from), 2: tx(DAYS[Math.floor(g.from / 24)]), 3: time(g.from)})}><span><em>{g.to - g.from >= 12 ? tx('+ {0} giờ trống', {0: hours(g.to - g.from)}) : '+'}</em></span></button>)}
              {week.services.map((x, i) => <span key={'s' + i} className="timeline-service" style={place(x)} title={tx('Bảo dưỡng') + ' · ' + clock(x.from) + '–' + clock(x.to)}><span className="sr-only">{tx('Bảo dưỡng')} {tx(DAYS[Math.floor(x.from / 24)])} {clock(x.from)}–{clock(x.to)}</span></span>)}
              {week.flights.map(x => {
                const warning = warningOf(x.slot), r = routes[x.route], label = routeLabel(game, r);
                return <button key={x.id + ':' + x.from} className={'timeline-flight' + (warning ? ' warning' : '') + (active !== null && active !== x.route ? ' faded' : '')} style={{...place(x), ...paint(x.route)}} onClick={() => onEdit(x.slot)} title={`${label} · ${tx(DAYS[Math.floor(x.from / 24)])} ${time(x.from)}–${time(x.to)}${warning ? ' · ' + tx(warning) : ''}`} aria-label={tx('Sửa chuyến {0}, {1}, {2}, {3}, {4}', {0: x.id, 1: p.id, 2: tx(DAYS[Math.floor(x.from / 24)]), 3: label, 4: time(x.from)}) + (warning ? '. ' + tx(warning) : '')}><b>{r.to}</b><small>{time(x.slot.start)}</small></button>;
              })}
            </div>
          </div>;
        })}
      </div>
    </div>
    <p className="timeline-key"><span className="key-gap">{tx('Giờ trống, bấm để thêm chuyến')}</span><span className="key-service">{tx('Bảo dưỡng hàng tuần')}</span></p>
  </section>;
}
