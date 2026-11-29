// One stable colour per route, used on the map and in the schedule so a route reads the same everywhere.
export const ROUTE_COLORS = ['#FF4D6D', '#7C5CFF', '#00B894', '#FF9F1C', '#1677FF', '#E056C1', '#0EA5B7', '#84CC16', '#F43F5E', '#8B5E3C'];
export const routeColor = index => ROUTE_COLORS[((index % ROUTE_COLORS.length) + ROUTE_COLORS.length) % ROUTE_COLORS.length];
