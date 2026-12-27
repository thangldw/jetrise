// Read-only weekly view shared by the schedule timeline and the fleet cards.
import {flightSegments, WEEK} from './week-time.js';
import {weeklySegments} from './maintenance.js';
import {aircraftUnavailable} from './fleet.js';

export const MIN_GAP_HOURS = 3;

const clip = x => ({...x, from: Math.max(0, x.start), to: Math.min(WEEK, x.end)});

// One aircraft's recurring week: flights, weekly checks and the free time between them, all within 0–168.
export function aircraftWeek(plane, schedules, day, durationOf) {
  const mine = schedules.filter(x => x.plane === plane.id);
  const flights = flightSegments(mine, durationOf).map(clip).sort((a, b) => a.from - b.from);
  const services = weeklySegments(plane, day).map(clip).filter(x => x.to > x.from);
  const gaps = [];
  let cursor = 0;
  for (const x of [...flights, ...services, {from: WEEK, to: WEEK}].sort((a, b) => a.from - b.from)) {
    if (x.from - cursor >= MIN_GAP_HOURS) gaps.push({from: cursor, to: x.from});
    cursor = Math.max(cursor, x.to);
  }
  return {rounds: mine.length, flights, services, gaps};
}

const ORDER = ['grounded', 'worn', 'idle', 'loss', 'earning', 'reserve'];

// Aircraft that need a decision come first; the rest keep the order the player acquired them in.
export function fleetStanding(game, forecast) {
  const scheduled = new Set(game.tycoon.schedules.map(x => x.plane));
  return game.fleet.map(plane => {
    const reason = aircraftUnavailable(plane, game.day), profit = forecast[plane.id]?.profit || 0;
    const kind = reason ? 'grounded' : plane.wear >= 90 ? 'worn' : plane.reserve ? 'reserve' : !scheduled.has(plane.id) ? 'idle' : profit < 0 ? 'loss' : 'earning';
    return {plane, kind, reason, profit, attention: ORDER.indexOf(kind) < ORDER.indexOf('earning')};
  }).sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind));
}

// Dark text on the light route colours, white on the rest: whichever has more contrast.
export function inkOn(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  const light = .2126 * r + .7152 * g + .0722 * b;
  return 1.05 / (light + .05) >= (light + .05) / .0526 ? '#fff' : '#050912';
}
