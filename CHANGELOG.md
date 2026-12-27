# Changelog

Only the current version is listed. Earlier changes are in the Git history.

## 0.49.0

- **Schedule** draws the whole fleet on one 168-hour axis instead of stacked cards in a scrolling box. Flight length, turnarounds, weekly checks and free time are to scale. Select free time to add a flight for that aircraft at that hour; select a route in the legend to highlight it. On phones the axis opens at today. The route and aircraft filters are gone, as the axis shows both.
- **Fleet** opens on forecast profit, hours in use and how many aircraft need attention. Aircraft that are grounded, worn, unscheduled or losing money come first, with the reason and the fitting action. Each card shows its real week.
- **3D globe.** The title screen, Headquarters and a new view on the network map show a living globe: day and night, city lights, clouds, every hub's routes and today's flights. It is drawn with WebGL2 and no added library. Drag to turn, zoom with the wheel or buttons, select a destination to open its route. Without WebGL2 the flat map still works; with reduced motion the globe stands still.
- **Headquarters** opens on the airline itself, with the forecast and main actions beside the globe. Priorities, standing, chapter, trend and results follow in one compact page; the shortcut tiles that repeated the tabs and dock are gone.
- **Run several days.** The run-day briefing can now run up to seven days. It stops for a decision, a new urgent alert, extra cancellations, a delivery or lease return, a promotion, a loss or a cash shortfall. Each day is settled by the same rule as a single day.
- **Quick search** (Ctrl/Cmd+K) jumps to any tool, aircraft, route or airport.
- **Airline card**: a 1200×630 picture of the airline to save or share, drawn on the device.
- **Strategy office** opens on a two-week horizon: forecast daily profit, economic phase, events, contracts and leases on one time axis, then the decisions that are waiting, each with its action. Ten tabs are now five groups; the banner repeated on every tab is gone. Advanced rival options moved below the fare simulator, and market share is one stacked bar.
- **Appearance** setting: system, light or dark.
- The flat map fills its frame edge to edge, keeps the network clear of the route panel, is no longer stretched in the global view and has a dark theme.
- On tablets in portrait, the alerts button is no longer covered by quick search.
- Fixed: adding a flight could preselect a route from another hub than the chosen aircraft's.
- Fixed: reserve aircraft were counted as waiting for a schedule.
- Fixed: the aircraft market disabled every purchase at eight aircraft even when hubs and hangars allowed up to 24.
- Fixed: a route's estimated profit read $0 when the chosen aircraft was airborne or in its weekly check at midnight.
- Fixed: a line across the Arctic on every map, caused by coastlines that cross the antimeridian.
- Fixed: messages were hidden behind the dock; workspace tabs stacked into several rows on phones.
