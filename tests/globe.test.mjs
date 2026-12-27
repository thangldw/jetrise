import test from 'node:test';
import assert from 'node:assert/strict';
import {toVector, cameraBasis, project, liftedArc, arcAt, frameGlobe, placeLabels, angleBetween} from '../src/globe-math.js';
import {careerNetwork} from '../src/globe-network.js';
import {busiestHour} from '../src/live-map.js';
import {WORLD_LAND} from '../src/data/world-land.js';
import {createGame, routesFor, transition} from '../src/game.js';

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} != ${b}`);
const HAN = {lat: 21.2, lon: 105.8}, NRT = {lat: 35.8, lon: 140.4}, LAX = {lat: 33.9, lon: -118.4};
const view = {cx: 100, cy: 100, r: 50};

test('the point under the camera projects to the centre, north is up and east is right', () => {
  const basis = cameraBasis(HAN), at = a => project(toVector(a), basis, view);
  near(at(HAN).x, 100);
  near(at(HAN).y, 100);
  assert.ok(at({lat: 30, lon: 105.8}).y < 100);
  assert.ok(at({lat: 21.2, lon: 115}).x > 100);
  assert.equal(at({lat: -21.2, lon: -74.2}).front, false);
});

test('route arcs start and end on the surface, rise in between and cross the antimeridian without a detour', () => {
  const short = liftedArc(HAN, NRT), long = liftedArc(HAN, LAX), height = p => Math.hypot(...p);
  for (const arc of [short, long]) { near(height(arc[0]), 1); near(height(arc.at(-1)), 1); }
  assert.ok(height(long[24]) > height(short[24]) && height(short[24]) > 1);
  const step = Math.max(...long.slice(1).map((p, i) => Math.hypot(...p.map((n, k) => n - long[i][k]))));
  assert.ok(step < .08);
  assert.deepEqual(arcAt(long, 0), long[0]);
  assert.deepEqual(arcAt(long, 1), long.at(-1));
});

test('framing keeps every airport on the visible side and never zooms past its limit', () => {
  for (const airports of [[HAN], [HAN, NRT], [HAN, NRT, LAX], [{lat: 0, lon: 179}, {lat: 0, lon: -179}]]) {
    const frame = frameGlobe(airports);
    assert.ok(frame.zoom >= 1 && frame.zoom <= 2.4);
    for (const a of airports) assert.ok(angleBetween(toVector(frame), toVector(a)) < Math.PI / 2);
  }
  assert.ok(Math.abs(frameGlobe([{lat: 0, lon: 179}, {lat: 0, lon: -179}]).lon) > 179);
  assert.deepEqual(frameGlobe([]), {lat: 15, lon: 0, zoom: 1});
});

test('overlapping labels are dropped in priority order', () => {
  const box = (id, x) => ({id, x, y: 0, w: 40, h: 20});
  assert.deepEqual(placeLabels([box('hub', 0), box('hidden', 20), box('far', 80)]).map(b => b.id), ['hub', 'far']);
});

test('the career network lists hubs, opened routes and the selected route without changing the career', () => {
  const act = (s, a) => { const r = transition(s, a); assert.ok(!r.error, r.error); return r.game; };
  let s = act(createGame(), {type: 'setup', name: 'Aurora Air', origin: 'HAN', logo: 'planet', color: '#123abc', models: ['A320', 'B738']});
  s = act(act(act(s, {type: 'founding-next'}), {type: 'unlock', route: 1}), {type: 'founding-finish'});
  const before = JSON.stringify(s), n = careerNetwork(s, routesFor(s), 2);
  assert.deepEqual(n.arcs.map(a => [a.index, a.planned]), [[1, false], [2, true]]);
  assert.equal(n.points[0].iata, 'HAN');
  assert.equal(n.points[0].hub, true);
  for (const a of n.arcs) assert.ok(n.airports[a.from] && n.airports[a.to]);
  assert.equal(JSON.stringify(s), before);
});

test('the live view opens at the busiest daytime hour', () => {
  const leg = (departure, arrival) => ({departure, arrival});
  assert.equal(busiestHour([leg(9, 11), leg(10, 12)]), 10);
  assert.equal(busiestHour([leg(1, 2)], 6), 6);
});

test('coastlines never jump across the whole map', () => {
  WORLD_LAND.forEach((d, i) => {
    for (const ring of d.split('M').filter(Boolean)) {
      const p = ring.replace('Z', '').split('L').map(q => q.split(',').map(Number));
      // Antarctica alone closes along the bottom edge.
      for (let k = 0; k < p.length; k++) { const a = p[k], b = p[(k + 1) % p.length]; assert.ok(Math.abs(a[0] - b[0]) < 300 || (a[1] === 500 && b[1] === 500), `outline ${i}`); }
    }
  });
});
