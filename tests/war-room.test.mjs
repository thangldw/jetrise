import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame, context, transition} from '../src/game.js';
import {campaignStatus, contractOffers, marketEvents} from '../src/gameplay.js';
import {projectedWeekReports} from '../src/planner.js';
import {HORIZON_DAYS, marketSplit, strategyHorizon, strategyPriorities} from '../src/war-room.js';

const board = game => {
  const ctx = context(game), reports = projectedWeekReports(ctx, game.tycoon, false);
  return {ctx, reports, horizon: strategyHorizon(game, ctx, reports), priorities: strategyPriorities(game, ctx, reports, campaignStatus(game))};
};
const step = (game, action) => { const r = transition(game, action); assert.equal(r.error, undefined, r.error); return r.game; };

test('the horizon covers fourteen days, forecasts seven and never leaves its axis', () => {
  const game = createGame(), before = structuredClone(game), {horizon, reports} = board(game);
  assert.equal(horizon.days.length, HORIZON_DAYS);
  assert.deepEqual(horizon.days.slice(0, 7).map(d => d.profit), reports.map(r => r.report.profit));
  assert.ok(horizon.days.slice(7).every(d => d.profit === null));
  for (const lane of horizon.lanes) for (const s of lane.spans) assert.ok(horizon.first <= s.from && s.from <= s.to && s.to <= horizon.last, s.key);
  assert.deepEqual(game, before, 'reading the board must not change the career');
});

test('an upcoming event stays a range until it is researched', () => {
  const game = createGame(), event = marketEvents(context(game)).find(e => e.start > game.day);
  const span = g => board(g).horizon.lanes.find(l => l.id === 'events').spans.find(s => s.key === event.id);
  assert.equal(span(game).known, false);
  assert.ok(span(game).low < span(game).high);
  const after = span(step(game, {type: 'market-research', id: event.id}));
  assert.equal(after.known, true);
  assert.equal(after.low, event.factor);
});

test('offers, unmet contracts and claimable goals ask for a decision', () => {
  let game = createGame();
  const offer = contractOffers(context(game))[0];
  assert.ok(offer);
  assert.ok(board(game).priorities.some(p => p.id === 'offers' && p.until === offer.start - 1));
  game = step(game, {type: 'contract-accept', id: offer.id, negotiate: false});
  while (game.day < offer.start) game = step(game, {type: 'advance'});
  assert.ok(board(game).horizon.lanes.find(l => l.id === 'contracts').spans.some(s => s.key === offer.id && s.kind === 'contract'));
  game = structuredClone(game);
  game.tycoon.schedules = [];
  const behind = board(game).priorities.find(p => p.id === 'contract-behind');
  assert.equal(behind.tone, 'urgent');
  assert.equal(behind.target, Math.ceil(offer.target * .9));
  assert.equal(board(game).priorities.some(p => p.id === 'reward'), campaignStatus(game).some(g => g.ready));
});

test('market split adds up over all markets and is absent without rivals', () => {
  assert.equal(marketSplit({}), null);
  assert.equal(marketSplit(undefined), null);
  const m = {player: 10, swift: 4, aurelia: 6, outside: 5};
  assert.deepEqual(marketSplit({competition: {markets: [m, m]}}), {player: 20, swift: 8, aurelia: 12, outside: 10, flying: 40});
});

test('neighbouring phases of the same kind read as one, and only a real change asks for a decision', () => {
  for (let startDay = 1; startDay <= 12; startDay++) for (const day of [20, 26, 50, 80, 110]) {
    const game = createGame();
    game.day = day; game.gameplay.cycle = true; game.gameplay.startDay = startDay;
    const ctx = {...context(game), day, gameplay: game.gameplay};
    const phases = strategyHorizon(game, ctx, []).lanes.find(l => l.id === 'economy').spans;
    for (let i = 1; i < phases.length; i++) assert.notEqual(phases[i].phase, phases[i - 1].phase);
    if (phases.length === 1) assert.ok(!strategyPriorities(game, ctx, [], []).some(p => p.id === 'phase'));
  }
});
