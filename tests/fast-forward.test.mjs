import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame, forecast, restoreGame, routeInfo, transition} from '../src/game.js';
import {fastForward, MAX_RUN_DAYS} from '../src/fast-forward.js';
import {dilemmaFor} from '../src/dilemmas.js';

const act = (s, a) => { const r = transition(s, a); assert.ok(!r.error, r.error); return r.game; };
function career() {
  let s = act(createGame(), {type: 'setup', name: 'Aurora Air', origin: 'HAN', logo: 'planet', color: '#123abc', models: ['A320', 'B738']});
  s = act(act(act(s, {type: 'founding-next'}), {type: 'unlock', route: 1}), {type: 'founding-finish'});
  for (const p of s.fleet) s = act(s, {type: 'add-weekly', plane: p.id, route: 1, days: [0, 1, 2, 3, 4, 5, 6], at: 8});
  return s;
}

test('running several days settles exactly what running them by hand would', () => {
  const start = career(), before = JSON.stringify(start), run = fastForward(start);
  let manual = start;
  const reports = [];
  for (let i = 0; i < run.reports.length; i++) { const r = transition(manual, {type: 'advance'}); manual = r.game; reports.push(r.report); }
  assert.ok(run.reports.length >= 1 && run.reports.length <= MAX_RUN_DAYS);
  assert.deepEqual(run.game, manual);
  assert.deepEqual(run.reports, reports);
  assert.equal(JSON.stringify(start), before);
  assert.deepEqual(restoreGame(JSON.stringify(run.game)), run.game);
});

test('it always stops on the day a decision appears, so none is skipped', () => {
  let s = career(), stops = 0;
  for (let i = 0; i < 12; i++) {
    const run = fastForward(s);
    let replay = s;
    run.reports.forEach((_, k) => { replay = transition(replay, {type: 'advance'}).game; if (k < run.reports.length - 1) assert.equal(dilemmaFor(replay), null); });
    if (run.stop.kind === 'decision') { stops++; assert.ok(dilemmaFor(run.game)); }
    s = run.game;
  }
  assert.ok(stops > 0);
});

test('it honours the requested length and never exceeds the cap', () => {
  assert.equal(fastForward(career(), 1).reports.length, 1);
  assert.ok(fastForward(career(), 99).reports.length <= MAX_RUN_DAYS);
});

test('a day that cannot be paid for changes nothing', () => {
  const broke = {...career(), cash: 0}, run = fastForward(broke);
  assert.ok(run.error);
  assert.equal(run.game, broke);
  assert.equal(run.reports.length, 0);
});

test('it stops before a day the airline cannot afford and on a loss', () => {
  const s = career(), first = transition(s, {type: 'advance'});
  const poor = {...s, tycoon: {...s.tycoon, schedules: []}};
  const run = fastForward(poor);
  assert.equal(run.reports.length, 1);
  assert.equal(run.stop.kind, 'loss');
  assert.ok(first.report.day === s.day && forecast(first.game));
});

test('a route estimate does not read as zero because the aircraft is airborne at midnight', () => {
  const s = career(), plane = s.fleet[0].id, idle = routeInfo(s, 1, plane).estimate;
  const busy = structuredClone(s);
  busy.fleet[0].airborneUntilAt = (busy.day - 1) * 24 + 5;
  assert.ok(idle.flights > 0);
  assert.equal(routeInfo(busy, 1, plane).estimate.profit, idle.profit);
});
