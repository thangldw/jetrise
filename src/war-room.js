// What the strategy board shows: the next two weeks on one time axis, and the decisions waiting for the player.
// Pure and read-only: everything is derived from the career and the seven-day projection the office already runs.
import {ECONOMY_PHASES, contractOffers, economyPhase, marketEvents} from './gameplay.js';

export const HORIZON_DAYS = 14;

/**
 * Lanes of dated spans, clipped to the visible days. `from`/`to` are game days, both inclusive.
 * Market effects stay a range until the event starts or has been researched, exactly as on the market tab.
 */
export function strategyHorizon(game, ctx, reports) {
  const first = game.day, last = first + HORIZON_DAYS - 1;
  const clip = span => ({...span, from: Math.max(first, span.start), to: Math.min(last, span.end), cutStart: span.start < first, cutEnd: span.end > last});
  const visible = span => span.end >= first && span.start <= last;
  const economy = [];
  if (game.gameplay.cycle) {
    for (let day = first; day <= last;) {
      const phase = economyPhase(ctx, day);
      const before = economy.at(-1);
      if (before?.phase === phase.id) before.end = phase.end;
      else economy.push({key: 'phase-' + phase.start, kind: 'phase', phase: phase.id, name: ECONOMY_PHASES[phase.id].name, start: phase.start, end: phase.end});
      day = phase.end + 1;
    }
    economy.forEach((span, i) => { economy[i] = clip(span); });
  }
  const events = marketEvents(ctx).filter(visible).map(e => {
    const known = first >= e.start || game.gameplay.research.includes(e.id);
    return clip({key: e.id, kind: e.kind, name: e.title, start: e.start, end: e.end, known, low: known ? e.factor : e.low, high: known ? e.factor : e.high});
  });
  const contracts = [
    ...game.gameplay.contracts.filter(c => c.status === 'active' && visible(c)).map(c => clip({key: c.id, kind: 'contract', route: c.route, start: c.start, end: c.end})),
    ...contractOffers(ctx).map(c => clip({key: c.id, kind: 'offer', route: c.route, start: c.start, end: c.end}))
  ];
  const leases = game.fleet.filter(p => p.lease).map(p => ({key: p.id, kind: 'lease', plane: p.id, start: p.lease.paidDay, end: p.lease.paidDay + (p.lease.term || 14) - 1})).filter(visible).map(clip);
  return {
    first, last,
    days: Array.from({length: HORIZON_DAYS}, (_, i) => {
      const report = reports.find(r => r.report.day === first + i)?.report;
      return {day: first + i, profit: report ? report.profit : null, cancelled: report?.cancelled || 0};
    }),
    lanes: [['economy', economy], ['events', events], ['contracts', contracts], ['leases', leases]].map(([id, spans]) => ({id, spans})).filter(l => l.spans.length)
  };
}

/** Decisions worth the player's attention now, most pressing first. */
export function strategyPriorities(game, ctx, reports, goals) {
  const list = [], day = game.day, cancelled = reports.reduce((n, r) => n + r.report.cancelled, 0);
  if (cancelled) list.push({id: 'recovery', tone: 'urgent', cancelled});
  const projected = reports.at(-1)?.report.contractState || [];
  for (const c of game.gameplay.contracts.filter(c => c.status === 'active')) {
    const end = projected.find(p => p.id === c.id);
    if (end?.status === 'lost') list.push({id: 'contract-behind', key: c.id, tone: 'urgent', route: c.route, delivered: end.delivered, target: Math.ceil(c.target * .9), penalty: c.penalty, end: c.end});
  }
  const goal = goals.find(g => g.ready);
  if (goal) list.push({id: 'reward', tone: 'reward', goal: goal.id, name: goal.name, reward: goal.reward});
  const offers = contractOffers(ctx);
  if (offers.length && game.gameplay.contracts.filter(c => c.status === 'active').length < 3) list.push({id: 'offers', tone: 'timed', count: offers.length, until: offers[0].start - 1});
  const event = marketEvents(ctx).find(e => e.end >= day && e.start <= day + 6);
  if (event) list.push({id: 'event', tone: 'timed', kind: event.kind, name: event.title, start: event.start, end: event.end, active: event.start <= day});
  if (game.gameplay.cycle) {
    const now = economyPhase(ctx, day);
    if (now.end - day < 7) { const next = economyPhase(ctx, now.end + 1); if (next.id !== now.id) list.push({id: 'phase', tone: 'timed', phase: next.id, name: next.name, start: next.start}); }
  }
  if (!game.strategy) list.push({id: 'rivals', tone: 'idea'});
  return list;
}

/** Today's expected split of regular passengers across every market the airline competes in. */
export function marketSplit(report) {
  const markets = report?.competition?.markets;
  if (!markets?.length) return null;
  const sum = key => markets.reduce((n, m) => n + m[key], 0);
  const split = {player: sum('player'), swift: sum('swift'), aurelia: sum('aurelia'), outside: sum('outside')};
  return {...split, flying: split.player + split.swift + split.aurelia};
}
