// Pure geometry for the 3D globe: no DOM, no WebGL. World axes: +Y is the north pole, longitude 0 faces +Z, east is +X.
const RAD = Math.PI / 180;

/** @param {{lat:number, lon:number}} a */
export function toVector(a) {
  const lat = a.lat * RAD, lon = a.lon * RAD, c = Math.cos(lat);
  return [c * Math.sin(lon), Math.sin(lat), c * Math.cos(lon)];
}

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const angleBetween = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b))));

/** Rows are the camera's right, up and forward axes in world space, for a camera above `lat`/`lon`. */
export function cameraBasis({lat, lon}) {
  const f = toVector({lat, lon}), l = lon * RAD, right = [Math.cos(l), 0, -Math.sin(l)];
  const up = [f[1] * right[2] - f[2] * right[1], f[2] * right[0] - f[0] * right[2], f[0] * right[1] - f[1] * right[0]];
  return {right, up, forward: f};
}

/**
 * Orthographic projection of a world vector. `front` is false when the globe itself hides the point; a raised point
 * past the limb stays visible because it clears the disc.
 */
export function project(v, basis, view) {
  const x = dot(v, basis.right), y = dot(v, basis.up), z = dot(v, basis.forward);
  return {x: view.cx + x * view.r, y: view.cy - y * view.r, z, front: z > 0 || x * x + y * y > 1.0001};
}

/** Points along the great circle, lifted off the surface so long routes arch higher than short ones. */
export function liftedArc(a, b, steps = 48) {
  const va = toVector(a), vb = toVector(b), angle = angleBetween(va, vb), points = [];
  const peak = Math.min(.24, .012 + angle * .13), s = Math.sin(angle);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, p = s < 1e-6 ? 1 - t : Math.sin((1 - t) * angle) / s, q = s < 1e-6 ? t : Math.sin(t * angle) / s;
    const h = 1 + peak * Math.sin(Math.PI * t);
    points.push([(va[0] * p + vb[0] * q) * h, (va[1] * p + vb[1] * q) * h, (va[2] * p + vb[2] * q) * h]);
  }
  return points;
}

/** Linear position on a sampled arc at 0..1. */
export function arcAt(points, t) {
  const at = Math.max(0, Math.min(1, t)) * (points.length - 1), i = Math.min(points.length - 2, Math.floor(at)), f = at - i, a = points[i], b = points[i + 1];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

/** Camera position and zoom that keep every airport in view, never further out than the whole globe. */
export function frameGlobe(airports, maxZoom = 2.4) {
  if (!airports.length) return {lat: 15, lon: 0, zoom: 1};
  const vectors = airports.map(toVector), sum = vectors.reduce((s, v) => [s[0] + v[0], s[1] + v[1], s[2] + v[2]], [0, 0, 0]), length = Math.hypot(...sum);
  const centre = length < 1e-6 ? vectors[0] : sum.map(n => n / length);
  const reach = Math.max(...vectors.map(v => angleBetween(centre, v)));
  const zoom = reach >= Math.PI / 3 ? 1 : Math.max(1, Math.min(maxZoom, .62 / Math.max(.05, Math.sin(reach))));
  return {lat: Math.max(-60, Math.min(60, Math.asin(centre[1]) / RAD)), lon: Math.atan2(centre[0], centre[2]) / RAD, zoom};
}

/** Keeps labels readable: earlier entries win, later ones that would overlap are dropped. */
export function placeLabels(items, gap = 4) {
  const kept = [];
  for (const item of items) {
    if (kept.every(k => item.x + item.w + gap <= k.x || k.x + k.w + gap <= item.x || item.y + item.h + gap <= k.y || k.y + k.h + gap <= item.y)) kept.push(item);
  }
  return kept;
}
