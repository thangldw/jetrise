import React, {useMemo} from 'react';
import {CalendarDots, CalendarPlus, Plus, Wrench} from '@phosphor-icons/react';
import {useI18n} from './i18n.jsx';
import {context, Engine, fleetCapacity, money} from './game.js';
import {AircraftSilhouette} from './AircraftSilhouette.jsx';
import {fleetForecast} from './AircraftProfitability.jsx';
import {aircraftWeek, fleetStanding} from './week-board.js';
import {WeekStrip} from './WeekTimeline.jsx';

const TAG = {grounded: 'Đang nằm đất', worn: 'Cần bảo dưỡng', idle: 'Chưa có lịch', loss: 'Đang lỗ', earning: 'Đang sinh lãi', reserve: 'Dự phòng'};
const ADVICE = {worn: 'Hao mòn cao, cần bảo dưỡng trước khi xếp lịch.', idle: 'Máy bay này chưa bay chuyến nào nên chưa có doanh thu.', loss: 'Lịch hiện tại dự kiến lỗ. Thử tuyến khác hoặc đổi cabin.'};

export function FleetOverview({game, types, Button, open, onExpand}) {
  const {t: tx, locale, number, airportLabel} = useI18n();
  const ctx = useMemo(() => context(game), [game]), forecast = fleetForecast(game);
  const standing = useMemo(() => fleetStanding(game, forecast), [game, forecast]);
  const percent = n => new Intl.NumberFormat(locale, {maximumFractionDigits: 1}).format(n) + '%';
  const used = id => Engine.utilization(ctx, game.tycoon, id), profit = standing.reduce((n, x) => n + x.profit, 0), waiting = standing.filter(x => x.attention).length;
  return <div className="fleet-overview">
    <div className="fleet-summary">
      <dl>
        <div><dt>{tx('Lãi khai thác · 7 ngày tới')}</dt><dd className={profit < 0 ? 'negative' : 'positive'}>{money(profit)}</dd></div>
        <div><dt>{tx('Giờ bay toàn đội')}</dt><dd>{percent(game.fleet.reduce((n, p) => n + used(p.id), 0) / Math.max(1, game.fleet.length))}</dd></div>
        <div><dt>{tx('Cần bạn xem')}</dt><dd className={waiting ? 'waiting' : undefined}>{number(waiting)}</dd></div>
        <div><dt>{tx('Đội bay / sức chứa')}</dt><dd>{number(game.fleet.length + game.orders.length)}<small> / {number(fleetCapacity(game))}</small></dd></div>
      </dl>
      <Button primary icon={Plus} onClick={onExpand}>{tx('Mở rộng đội bay')}</Button>
    </div>
    {!!game.orders.length && <div className="workspace-orders">{game.orders.map(o => <p key={o.id || o.registration || o.deliverDay + o.model}><CalendarDots size={18}/>{tx('{0} · đã thanh toán · giao ngày {1}', {0: tx(types[o.model].name), 1: tx(o.deliverDay)})}</p>)}</div>}
    <div className="fleet-cards">{standing.map(({plane: p, kind, reason, attention, profit: gain}) => {
      const type = types[p.type], seats = game.tycoon.cabins[p.id].reduce((a, b) => a + b, 0), service = kind === 'grounded' || kind === 'worn';
      const studio = tab => open('fleet-studio', {plane: p.id, tab});
      return <article key={p.id} className={'fleet-card' + (attention ? ' attention' : '')} aria-labelledby={'fleet-' + p.id}>
        <header><div><h2 id={'fleet-' + p.id}>{p.id}</h2><p>{type.name} · {p.lease ? tx('Thuê') : tx('Sở hữu')}</p></div><span className={'fleet-tag ' + kind}>{tx(TAG[kind])}</span></header>
        <div className="fleet-portrait"><AircraftSilhouette type={type} livery={p.livery} brand={game.airline.color} title={type.name}/></div>
        <WeekStrip week={aircraftWeek(p, game.tycoon.schedules, game.day, x => Engine.duration(ctx, x.plane, x.route))}/>
        <dl className="fleet-figures">
          <div><dt>{tx('Lãi 7 ngày tới')}</dt><dd className={gain < 0 ? 'negative' : gain > 0 ? 'positive' : undefined}>{money(gain)}</dd></div>
          <div><dt>{tx('Giờ bay')}</dt><dd>{percent(used(p.id))}</dd></div>
          <div><dt>{tx('Hao mòn')}</dt><dd className={p.wear >= 90 ? 'negative' : undefined}>{percent(p.wear)}</dd></div>
        </dl>
        <p className="fleet-spec">{airportLabel(game, p.hub)} · {tx('{0} ghế', {0: seats})} · {tx('{0} km tầm bay', {0: number(type.range)})}</p>
        {attention && <p className="fleet-advice">{tx(reason || ADVICE[kind])}</p>}
        <div className="fleet-card-actions">
          {kind === 'idle' ? <Button primary icon={CalendarPlus} onClick={() => open('planner')}>{tx('Xếp lịch')}</Button> : service ? <Button primary icon={Wrench} onClick={() => studio('maintenance')}>{tx('Bảo dưỡng')}</Button> : null}
          <Button onClick={() => studio()}>{tx('Hồ sơ')}</Button><Button onClick={() => open('cabin', {plane: p.id})}>{tx('Cabin')}</Button>{!service && <Button onClick={() => studio('maintenance')}>{tx('Bảo dưỡng')}</Button>}
        </div>
      </article>;
    })}</div>
  </div>;
}
