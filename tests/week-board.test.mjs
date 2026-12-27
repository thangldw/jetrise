import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame, context, Engine} from '../src/game.js';
import {weeklyAircraftEconomics} from '../src/aircraft-economics.js';
import {aircraftWeek, fleetStanding, inkOn, MIN_GAP_HOURS} from '../src/week-board.js';
import {ROUTE_COLORS} from '../src/route-colors.js';

const plane = {id: 'A'};
const at = (id, start) => ({id, plane: 'A', route: 0, start});

test('a week is split into flights and the free time around them', () => {
  const week = aircraftWeek(plane, [at(1, 6), at(2, 13), {...at(3, 40), plane: 'B'}], 1, () => 6);
  assert.equal(week.rounds, 2);
  assert.deepEqual(week.gaps, [{from: 0, to: 6}, {from: 19, to: 168}], 'the one-hour turnaround is not offered as a gap');
  assert.ok(MIN_GAP_HOURS > 1);
});

test('a Sunday flight that ends on Monday is drawn at both ends of the axis', () => {
  const {flights, gaps} = aircraftWeek(plane, [at(1, 164)], 1, () => 10);
  assert.deepEqual(flights.map(x => [x.from, x.to]), [[0, 6], [164, 168]]);
  assert.ok(flights.every(x => x.slot.start === 164), 'both parts edit the same flight');
  assert.deepEqual(gaps, [{from: 6, to: 164}]);
});

test('gaps, flights and checks never overlap in a real career', () => {
  const game = createGame(), ctx = context(game);
  for (const p of game.fleet) {
    const {flights, services, gaps} = aircraftWeek(p, game.tycoon.schedules, game.day, x => Engine.duration(ctx, x.plane, x.route));
    for (const g of gaps) for (const x of [...flights, ...services]) assert.ok(x.to <= g.from || x.from >= g.to);
  }
});

test('aircraft that need a decision come first and the career is untouched', () => {
  const game = createGame(), ctx = context(game);
  const [first, second, last] = [game.fleet[0], game.fleet[1], game.fleet.at(-1)];
  game.tycoon.schedules = game.tycoon.schedules.filter(x => x.plane !== second.id);
  last.wear = 95;
  const before = structuredClone(game), list = fleetStanding(game, weeklyAircraftEconomics(ctx, game.tycoon));
  assert.equal(list.length, game.fleet.length);
  assert.equal(list[0].plane.id, last.id); assert.equal(list[0].kind, 'worn');
  assert.equal(list.find(x => x.plane.id === second.id).kind, last === second ? 'worn' : 'idle');
  const flags = list.map(x => x.attention);
  assert.deepEqual(flags, [...flags].sort((a, b) => b - a));
  assert.deepEqual(game, before);
  first.reserve = true; game.tycoon.schedules = [];
  assert.equal(fleetStanding(game, {}).find(x => x.plane.id === first.id).attention, false, 'a reserve aircraft is idle on purpose');
});

test('route labels stay readable on every route colour', () => {
  const lum = hex => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  for (const c of ROUTE_COLORS) { const a = lum(c), b = lum(inkOn(c).replace('#fff', '#ffffff')), ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); assert.ok(ratio >= 4.4, `${c}: ${ratio}`); }
});
