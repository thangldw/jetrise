// Read-only view of a career's network for the globe: airports, routes, today's legs and rival routes from every hub.
import {context, Engine} from './game.js';
import {getAirport} from './network.js';
import {scheduledLegs} from './live-map.js';
import {routeColor} from './route-colors.js';

export const RIVAL_COLORS = {swift: '#5AA2F0', aurelia: '#4CC38A'};

/** @param {any} game @param {Array<any>} routes @param {number} [selected] */
export function careerNetwork(game, routes, selected) {
  const hubs = Object.keys(game.hq.hubs), opened = new Set(game.openedRoutes), points = new Map();
  const add = (iata, extra) => {
    const airport = getAirport(game, iata);
    if (airport && !points.has(iata)) points.set(iata, {iata, lat: airport.lat, lon: airport.lon, hub: false, index: null, ...extra});
  };
  for (const hub of hubs) add(hub, {hub: true});
  const shown = [...new Set([...opened, ...(selected === undefined ? [] : [selected])])].filter(i => routes[i] && getAirport(game, routes[i].from) && getAirport(game, routes[i].to));
  const arcs = shown.map(i => {
    add(routes[i].from, {index: i});
    add(routes[i].to, {index: i});
    return {index: i, from: routes[i].from, to: routes[i].to, color: routeColor(i), planned: !opened.has(i)};
  });
  const rivals = (game.strategy?.rivals || []).flatMap(rival => [...(routes[rival.route] ? [routes[rival.route]] : []), ...(rival.network?.routes || [])]
    .filter(r => getAirport(game, r.from) && getAirport(game, r.to)).map(r => ({from: r.from, to: r.to, color: RIVAL_COLORS[rival.id] || '#9FB3C8'})));
  const ctx = context(game), home = getAirport(game, game.airline.origin);
  return {
    points: [...points.values()], arcs, rivals, day: game.day, homeLon: home?.lon || 0,
    airports: Object.fromEntries([...arcs, ...rivals].flatMap(a => [a.from, a.to]).map(code => [code, getAirport(game, code)])),
    legs: scheduledLegs(game, routes, (plane, route) => Engine.duration(ctx, plane, route), route => opened.has(route)),
  };
}
