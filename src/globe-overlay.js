// The 2D layer above the earth: route arcs, aircraft, airports and labels.
import {arcAt, liftedArc, placeLabels, project, toVector} from './globe-math.js';
import {airborneAt} from './live-map.js';

const JET = 'M0-11C1.4-11 1.7-8.6 1.7-6.5L1.7-3 11 3.2 11 5 1.7 2.4 1.7 7 4.6 9.2 4.6 10.6 0 9.4-4.6 10.6-4.6 9.2-1.7 7-1.7 2.4-11 5-11 3.2-1.7-3-1.7-6.5C-1.7-8.6-1.4-11 0-11Z';
let jet = null;
const arcs = new WeakMap();

/** Arc geometry only depends on the network, so it is computed once per network object. */
function geometry(network) {
  let g = arcs.get(network);
  if (!g) {
    const cache = new Map(), at = (from, to) => {
      const key = from + '>' + to;
      if (!cache.has(key)) cache.set(key, liftedArc(network.airports[from], network.airports[to]));
      return cache.get(key);
    };
    g = {at, vectors: new Map(network.points.map(p => [p.iata, toVector(p)]))};
    arcs.set(network, g);
  }
  return g;
}

function stroke(ctx, points, basis, view) {
  ctx.beginPath();
  let drawing = false;
  for (const point of points) {
    const p = project(point, basis, view);
    if (!p.front) { drawing = false; continue; }
    if (drawing) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y);
    drawing = true;
  }
  ctx.stroke();
}

/**
 * Draws one frame and returns the airports on screen (for hit testing) and the number of aircraft in the air.
 * `view` and coordinates are CSS pixels.
 */
export function drawOverlay(ctx, {network, basis, view, hour, selected, hover, brand, width, height, labels = true}) {
  const g = geometry(network);
  ctx.clearRect(0, 0, width, height);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.setLineDash([2, 6]);
  ctx.lineWidth = 1.4;
  for (const r of network.rivals) {
    ctx.strokeStyle = r.color;
    ctx.globalAlpha = .6;
    stroke(ctx, g.at(r.from, r.to), basis, view);
  }
  ctx.setLineDash([]);
  for (const a of [...network.arcs].sort((x, y) => Number(x.index === selected) - Number(y.index === selected))) {
    const active = a.index === selected, points = g.at(a.from, a.to);
    ctx.strokeStyle = a.color;
    ctx.setLineDash(a.planned ? [5, 6] : []);
    ctx.globalAlpha = active ? .4 : .2;
    ctx.lineWidth = active ? 9 : 6;
    stroke(ctx, points, basis, view);
    ctx.globalAlpha = 1;
    ctx.lineWidth = active ? 3 : 1.9;
    stroke(ctx, points, basis, view);
  }
  ctx.setLineDash([]);
  jet ??= new Path2D(JET);
  const flying = airborneAt(network.legs, hour);
  for (const leg of flying) {
    const points = g.at(leg.from, leg.to), here = project(arcAt(points, leg.t), basis, view);
    if (!here.front) continue;
    const step = leg.t < .98 ? .02 : -.02, next = project(arcAt(points, leg.t + step), basis, view), sign = Math.sign(step);
    ctx.save();
    ctx.translate(here.x, here.y);
    ctx.rotate(Math.atan2((next.y - here.y) * sign, (next.x - here.x) * sign) + Math.PI / 2);
    const scale = leg.route === selected ? 1.15 : .92;
    ctx.scale(scale, scale);
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(5,12,28,.75)';
    ctx.stroke(jet);
    ctx.fillStyle = '#fff';
    ctx.fill(jet);
    ctx.fillStyle = brand;
    ctx.fillRect(-4.4, 8.9, 8.8, 1.7);
    ctx.restore();
  }
  const active = network.arcs.find(a => a.index === selected), important = p => (p.iata === hover ? 8 : 0) + (active && (p.iata === active.to || p.iata === active.from) ? 4 : 0) + (p.hub ? 2 : 0);
  const visible = network.points.map(p => ({...p, ...project(g.vectors.get(p.iata), basis, view)})).filter(p => p.z > .04 && p.x > -20 && p.x < width + 20 && p.y > -20 && p.y < height + 20).sort((a, b) => important(b) - important(a));
  for (const p of visible) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.hub ? 5.5 : 4, 0, 7);
    ctx.fillStyle = p.hub ? brand : '#fff';
    ctx.fill();
    ctx.lineWidth = p.hub ? 2.5 : 2;
    ctx.strokeStyle = p.hub ? '#fff' : network.arcs.find(a => a.index === p.index)?.color || '#1677FF';
    ctx.stroke();
  }
  if (labels) {
    ctx.textBaseline = 'middle';
    const font = p => (p.hub ? '800 13px ' : '700 12px ') + '"Be Vietnam Pro",system-ui,sans-serif';
    const boxes = visible.map(p => {
      ctx.font = font(p);
      return {p, x: p.x + 10, y: p.y - 11, w: ctx.measureText(p.iata).width + 14, h: 22};
    });
    for (const b of placeLabels(boxes)) {
      const strong = important(b.p) >= 4;
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, 7);
      ctx.fillStyle = strong ? '#fff' : 'rgba(8,18,40,.78)';
      ctx.fill();
      ctx.font = font(b.p);
      ctx.fillStyle = strong ? '#0F172A' : '#fff';
      ctx.fillText(b.p.iata, b.x + 7, b.y + b.h / 2 + 1);
    }
  }
  return {visible, flying: flying.length};
}
