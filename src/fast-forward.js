// Runs several days in one go by repeating the ordinary `advance` action, and stops as soon as something needs the player.
// It adds no rules of its own: every day is settled by transition(), exactly as if it had been run by hand.
import {dayCashRequired, forecast, transition} from './game.js';
import {dilemmaFor} from './dilemmas.js';
import {operationAlerts} from './operation-alerts.js';

export const MAX_RUN_DAYS = 7;
const urgent = game => operationAlerts(game).alerts.filter(a => a.severity === 'urgent');

/** Why the player should look before the next day runs, or null. Problems that already existed at the start do not count. */
function interruption(before, game, report, baseline) {
  if ((game.gameplay?.tierBest || 0) > (before.gameplay?.tierBest || 0)) return {kind: 'tier'};
  if (dilemmaFor(game)) return {kind: 'decision'};
  const next = forecast(game);
  if (game.cash + 1e-6 < dayCashRequired(next)) return {kind: 'cash'};
  const alert = urgent(game).find(a => !baseline.alerts.has(a.id));
  if (alert) return {kind: 'alert', detail: alert.title};
  if ((next.cancelled || 0) > baseline.cancelled) return {kind: 'cancelled', count: next.cancelled};
  if (game.fleet.some(p => !before.fleet.some(q => q.id === p.id))) return {kind: 'delivery'};
  if (before.fleet.some(p => !game.fleet.some(q => q.id === p.id))) return {kind: 'returned'};
  if (report.profit < 0) return {kind: 'loss'};
  return null;
}

/**
 * @param {any} start @param {number} [days]
 * @returns {{game:any, error?:string, reports:any[], rows:any[], message:string, stop:{kind:string, detail?:string, count?:number}}}
 */
export function fastForward(start, days = MAX_RUN_DAYS) {
  const limit = Math.max(1, Math.min(MAX_RUN_DAYS, Math.floor(days) || 1));
  const baseline = {alerts: new Set(urgent(start).map(a => a.id)), cancelled: forecast(start).cancelled || 0};
  let game = start, rows = [], stop = null;
  const reports = [];
  while (!stop) {
    const result = transition(game, {type: 'advance'});
    if (result.error) {
      if (!reports.length) return {game: start, error: result.error, reports, rows, message: '', stop: {kind: 'error'}};
      stop = {kind: 'error', detail: result.error};
      break;
    }
    const before = game;
    ({game} = result);
    rows = result.rows || [];
    reports.push(result.report);
    stop = interruption(before, game, result.report, baseline) || (reports.length >= limit ? {kind: 'done'} : null);
  }
  return {game, reports, rows, message: 'Đã chạy ' + reports.length + ' ngày khai thác.', stop};
}
