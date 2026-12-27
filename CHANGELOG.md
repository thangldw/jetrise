# Changelog

## 0.49.0

- **Schedule** draws the whole fleet on one 168-hour axis instead of stacked cards in a scrolling box. Flight length, turnarounds, weekly checks and free time are to scale. Select free time to add a flight for that aircraft at that hour; select a route in the legend to highlight it. On phones the axis opens at today. The route and aircraft filters are gone, as the axis shows both.
- **Fleet** opens on forecast profit, hours in use and how many aircraft need attention. Aircraft that are grounded, worn, unscheduled or losing money come first, with the reason and the fitting action. Each card shows its real week.
- Fixed: adding a flight could preselect a route from another hub than the chosen aircraft's.
- Fixed: reserve aircraft were counted as waiting for a schedule.

## 0.48.0

- **3D globe.** The title screen, Headquarters and a new view on the network map show a living globe: day and night, city lights, clouds, every hub's routes and today's flights. It is drawn with WebGL2 and no added library. Drag to turn, zoom with the wheel or buttons, select a destination to open its route. Without WebGL2 the flat map still works; with reduced motion the globe stands still.
- **Headquarters** opens on the airline itself, with the forecast and main actions beside the globe. Priorities, standing, chapter, trend and results follow in one compact page; the shortcut tiles that repeated the tabs and dock are gone.
- **Run several days.** The run-day briefing can now run up to seven days. It stops for a decision, a new urgent alert, extra cancellations, a delivery or lease return, a promotion, a loss or a cash shortfall. Each day is settled by the same rule as a single day.
- **Quick search** (Ctrl/Cmd+K) jumps to any tool, aircraft, route or airport.
- **Airline card**: a 1200×630 picture of the airline to save or share, drawn on the device.
- **Strategy office** opens on a two-week horizon: forecast daily profit, economic phase, events, contracts and leases on one time axis, then the decisions that are waiting, each with its action. Ten tabs are now five groups; the banner repeated on every tab is gone. Advanced rival options moved below the fare simulator, and market share is one stacked bar.
- **Appearance** setting: system, light or dark.
- The flat map fills its frame edge to edge, keeps the network clear of the route panel, is no longer stretched in the global view and has a dark theme.
- Fixed: the aircraft market disabled every purchase at eight aircraft even when hubs and hangars allowed up to 24.
- Fixed: a route's estimated profit read $0 when the chosen aircraft was airborne or in its weekly check at midnight.
- Fixed: a line across the Arctic on every map, caused by coastlines that cross the antimeridian.
- On tablets in portrait, the alerts button is no longer covered by quick search.
- Fixed: messages were hidden behind the dock; workspace tabs stacked into several rows on phones.

## 0.47.0

- Three more daily decisions (21 in total): junior wings badges for young passengers (5-day demand lift), a sale-season cargo rush (+cash, extra wear on one aircraft) and a sunrise sightseeing flight (6-day lift). Existing effect types only; localised vi/en/ja.

## 0.46.0

- Three more daily decisions (18 in total): a football club charter (+cash, extra wear on one aircraft), local speciality snacks (4-day demand lift) and a hangar clean-up (fleet-wide wear reduction). Existing effect types only; localised vi/en/ja.

## 0.45.0

- Four late-game achievements (22 in total): 500,000 passengers, 90 days of operation, a fleet of 40 and 60 routes. Derived from the career, so they unlock retroactively; vi/en/ja.

## 0.44.0

- Three more daily decisions (15 in total): a cabin pet service (5-day demand lift), renting an aircraft to a film crew (+cash, extra wear on one aircraft) and a loyalty week with double miles (7-day lift). Existing effect types only; localised vi/en/ja.

## 0.43.0

- Five new achievements (18 in total): 100,000 passengers, a full month of operation, a fleet of 20, 30 routes, and answering 10 daily decisions. Like the others they are derived from the career, so existing careers unlock them retroactively; localised vi/en/ja.

## 0.42.0

- Five new daily decisions: a luxury tour charter (+cash, extra wear on one aircraft), an air show stand (6-day demand lift), a cabin refresh (7-day lift), school holidays with family fares (4-day lift) and weekend mechanic overtime (fleet-wide wear reduction). All use the existing effect types, so saves and validation are unchanged; localised vi/en/ja. Twelve decisions in total.

## 0.41.2

- README, GAMEPLAY, DESIGN and ARCHITECTURE updated for everything shipped since 0.10: founding scenarios, tier unlocks, fixed-timetable scheduler, progression and daily decisions, insolvency, the light theme, new modules and storage keys. New screenshots (title, network, headquarters).

## 0.41.1

- "Fuel my next build" is now in the top bar: labelled on wide screens, icon-only when the bar is tight (and on phones).

## 0.41.0

- "Fuel my next build" button on the title screen (next to the language select) and in Settings; opens a dialog with the Ko-fi and ShopeePay QR codes, localised vi/en/ja.

## 0.40.3

- Title screen map is centred on the player's home (career hub, or the main hub of the market detected from timezone/language) with a few thin route arcs instead of one thick arc.
- Title palette unified (ink + blue map, orange only on the wordmark accent and play button); language select restyled as a light pill.

## 0.40.2

- The 509 kB coastline data is now a separate chunk loaded on demand and shared by the network map, the day replay and the title screen. The main bundle drops from 2,582 kB to 2,075 kB (844 kB to 653 kB gzip); maps draw the sea first and the land a moment later on a cold load.

## 0.40.1

- The day replay uses the same light sea, lifted white land and ink labels as the network map, with blue routes, an orange flown trail and an orange progress bar, replacing the old night palette.

## 0.40.0

- The low drone is replaced by synthesised background music while sound is on: a slow four-chord pad with a bass note and a sparse high arpeggio, scheduled ahead of the audio clock. No audio files are added; it pauses during the day replay and follows the volume setting.

## 0.39.0

- After a day closes, each destination marker on the network map pops a chip with that route's profit for the day (green gain, red loss, compact figures). The chips stay until the next day closes; they are session-only, built from the day's settlement rows.

## 0.38.0

- Five chapters, one per standing tier (Takeoff, Reaching the region, National carrier, Across the continent, Worldwide), each with a short story line and objectives drawn from the achievement rules plus the next tier. The HQ overview opens with the current chapter card; for careers with tier unlocks it names the aircraft the next chapter unlocks.

## 0.37.0

- When AI competition is on, the HQ overview shows a Rival watch card: each rival with its style (Swift Air low-cost, Aurelia premium, as already set in the rules), current route, fare level, weekly load and profit, and its latest notice.

## 0.36.0

- The auto-scheduler takes a per-route daily maximum of 1, 2 or 3 departures (default 1), chosen next to the rebuild/keep toggle. Departures on the same route stay at least 2 hours apart, so spare aircraft can be used when there are few routes.

## 0.35.0

- Three new daily decisions change network demand for a few days: an ad campaign (+8% for 5 days), a rival fare cut (match for +5%, or hold fares and lose 5%, for 4 days) and a festival (+10% for 3 days). The running effect is stored as gameplay.boost (optional, validated) and applied in the demand model.

## 0.34.0

- Schedule page opens with two cards: Auto-schedule (shows aircraft with no flights; one tap computes the proposal and scrolls to it) and profit over the last 7 closed days with a bar per day.
- Route panel: the middle tile now shows estimated profit per round trip for the selected aircraft, with demand and scheduled seats beneath.

## 0.33.0

- Unlocked achievements (gameplay.achievements) and the best standing tier (gameplay.tierBest) are recorded in the save when a day closes or a route, aircraft or recovery is added, validated on restore, and no longer kept in browser storage. Toasts and the promotion card fire when the save gains one during a session; loading a career never replays old ones.

## 0.32.1

- Phone: HUD fits two rows (cash and day, then controls and Run day), bottom nav has a readable active state, metric values no longer wrap mid-number, labels clear the corner icon.
- Dark mode: active dock item, standing ladder, guide badges and decision options have proper contrast.
- Japanese checked on the main pages (system Japanese font fallback renders).

## 0.32.0

- First-route suggestions are no longer the same three every time: two domestic routes are drawn from the six best candidates and one international from the five best, seeded by the airline's name, colour, hub and starting fleet, so the offer is stable within a career but differs between careers.
- A "Suggest other routes" button redraws the offer.

## 0.31.4

- Fix: the top bar of founding steps 2 and 3 (fleet, first route) was dark with dark text. It is now a light sticky bar; cards and buttons on those steps follow the new look.

## 0.31.3

- Fix: a recovery wet lease only replaced the one round that was clicked, so the grounded aircraft's other rounds were still cancelled. The leased aircraft now takes over every round the grounded aircraft cannot fly during the 3-day lease (later rounds that day and the next two days), where the leased aircraft is free and within its term.

## 0.31.2

- Fix: operation metric tiles (ledger, strategy, dialogs) had a card background but no padding; they now have proper padding, sentence-case labels and larger values.

## 0.31.1

- Fix: the operations banner heading was dark text on a dark background. Headings now inherit their container's colour, and the banner uses the blue-violet gradient with white text.

## 0.31.0

- Network map fills the stage on desktop with the route panel floating over it; the regional view is framed to the element's aspect ratio, so the map is no longer stretched.
- HUD gains a standing-goal ring and week dots; the route panel gets tiles for expected load, daily demand and economy fare.
- The founding screen follows the light theme.

## 0.30.0

- Schedule grid: each flight is a solid block in its route colour (same colour as on the map), today's column is highlighted, the long clock note is hidden.
- Route panel title is the airport pair in codes with the route colour dot; fleet cards, week row, dialogs and the day result headline follow the new look.

## 0.29.0

- Network map: light blue sea, lifted white land, one stable colour per route (selected route thicker with a glow), white pill markers with route-coloured rings, floating white controls.
- Title screen, promotion card, achievement toast and decision card follow the new look.

## 0.28.0

- New visual system: cool light surfaces, near-black text, blue for primary actions, orange only for Run day; white cards with soft shadows; segmented tabs. Dark tokens updated to match.
- HUD is a row of floating cards (brand, cash, weekday and day, alerts) replacing the navy bar and split-flap board; the dock is a white floating pill bar.
- Typeface: Be Vietnam Pro 400-800 self-hosted (Latin, Latin Extended, Vietnamese; SIL OFL); Japanese falls through to Hiragino Sans / Yu Gothic UI / Noto Sans JP. Barlow Condensed removed.

## 0.27.1

- HUD board: only digits sit on flap tiles; $, separators and the day label are plain amber text; larger digits and a fainter split line.

## 0.27.0

- A title screen opens each browser session: JetRise wordmark over a chart-style map with a magenta airway and a jet crossing the screen, Continue / Found an airline, How to play, and language choice. Static under reduced motion.

## 0.26.0

- All workspaces share the chart look: paper background, cream panels with ink borders and offset shadow, ink pill tabs, and Barlow Condensed headings.
- Barlow Condensed 600/700 (latin, latin-ext, Vietnamese; SIL OFL 1.1) is self-hosted so it works offline and in a desktop build.

## 0.25.0

- Today's fog and storms show as drifting cloud icons (fog lines, storm cloud with lightning) above the affected airports, over a dashed impact ring; static under reduced motion.

## 0.24.0

- Hub marker on the map carries a control-tower icon and a parked-aircraft chip (aircraft based at the hub minus those airborne).
- Major destination airports get a larger, haloed dot.

## 0.23.0

- New careers (gameplay.unlocks, set at founding) unlock larger aircraft as the airline climbs standing tiers: up to 200 cabin units at start-up, 260 regional, 350 national, 450 continental, all at global. Existing careers are not gated.
- The aircraft market shows each model's side-view art and a lock badge with the tier needed; the promotion card lists models newly unlocked.

## 0.22.0

- An airline with no flights left that cannot pay today's fixed costs is insolvent: a bankruptcy screen replaces the soft-lock.
- One-time restructuring injects 15% of starting capital (gameplay.restructured, optional and validated); afterwards the only way out is to start over.

## 0.21.0

- When AI competition is on, rival routes appear on the network map as dotted airways in each rival's colour (offset so shared markets stay visible), with a legend counting markets contested with your network.

## 0.20.0

- About one day in three (from day 3) a two-option decision card appears on the HQ overview: early fleet check, bulk ticket block, sports charter or crew bonus. Effects are immediate (cash and aircraft wear), scaled to starting capital, deterministic per day, and recorded in gameplay.choices (optional, validated on restore; older saves load unchanged).

## 0.19.0

- Reaching a higher airline standing tier for the first time shows a full-screen promotion card with confetti, a chime and the next tier goal.
- Fix: the achievement toast from 0.18.0 was mounted only on the founding screen; it now runs in the main game.

## 0.18.0

- 13 achievements derived from career state (routes, operating days, passengers, million-dollar day, fleet size, contracts, rescues, hubs); older careers unlock retroactively without save changes.
- A gold medal toast with a chime pops for each new unlock; the How to play tab shows the full badge board with locked badges greyed.

## 0.17.0

- Fleet cards restyled as flight-progress strips (ink border, livery tab, dashed divider) with a 7-day row showing departures per weekday.

## 0.16.0

- Split-flap HUD digits flip when cash or day change; a +/− cash chip rises under the board after each day, with a cash chime when sound is on.
- The day result headline counts up to the profit.

## 0.15.0

- HUD: cash and day render as a split-flap departure board.
- Main sections move to a floating bottom dock of icon tiles (desktop); the header keeps brand, alerts and Run day.
- Coach mark: a short bobbing pointer above the dock tile for the next core step (open a first route, then schedule aircraft).

## 0.14.0

- Network map restyled as a daytime aeronautical chart: Natural Earth 1:50m coastlines (simplified), cream land, chart-blue sea and graticule, magenta airways (selected route solid), chart-style markers; night glow and city lights removed.
- New aircraft art: top-down airliner with drop shadow on the map, and a detailed side view (tail and cheatline in livery colour, windows, wing, engines) on fleet cards.

## 0.13.0

- Game look: descriptive subtitles, metric captions, guided-mode hint and aircraft footnotes are hidden; KPI cards become dark HUD tiles with large numbers; rounder cards and pill tabs.

## 0.12.0

- Headquarters overview is less text-heavy: KPI cards carry icons, and the four text-only panels (alerts, compare, weekly review, scale) are replaced by one row of icon shortcut tiles with fleet and route counts.

## 0.11.0

- Strategy office opens on a new "How to play" tab: a four-step game loop with the next step highlighted, a tile per tab explaining its purpose, and quick tips.
- Strategy tabs carry icons; long intro paragraphs on Contracts, Market and Campaign collapse behind a "How it works" toggle.

## 0.10.2

- Auto scheduler no longer repeats a route within a day and adds no turnaround gap; aircraft that keep existing flights now always get a weekly check. With more aircraft than routes, extra aircraft stay idle until another route is opened.

## 0.10.1

- Auto scheduler now publishes fixed timetables: one whole-hour departure repeated daily or on T2-T4-T6-CN, T3-T5-T7-CN, T2-T4-T7 or T3-T5-CN patterns, and at most one departure per route per day (no turnaround gap added; aircraft may fly back-to-back).

## 0.10.0

- Crew hours for new careers: pilot demand follows the busiest weekday of the schedule (two pilots per flight, nine block hours each per day, 10% reserve) instead of a flat four per aircraft, so a denser timetable needs more pilots or pays for agency crew. Headquarters › Staff explains the figure. Careers founded earlier are unchanged.

## 0.9.0

- Fleet cards show a side view of each aircraft in its livery colour, sized by class: regional, narrowbody, widebody or double-deck.

## 0.8.0

- Airline standing on the Headquarters overview: airline value (cash + resale value of owned aircraft − loans) moves the airline up five tiers, from start-up to global carrier (3×, 6×, 12× and 24× the starting capital), with progress to the next tier.

## 0.7.0

- Economic cycle for new careers: four-week phases (stable, boom +12% demand, slowdown −8%, recession −18%, with fuel moving the same way) chosen deterministically from the career start. The first four weeks are always stable and the next phase is announced a week ahead in Strategy › Market. Careers founded earlier are unchanged.

## 0.6.0

- Headquarters overview shows the last 28 settled days as a chart: daily profit bars (gains and losses) over the revenue line, with total profit and current cash.

## 0.5.0

- The fleet ceiling grows with the network: 8 aircraft at the home hub, +4 for each additional hub and +2 for each hangar level, up to 24 including orders.
- The automatic scheduler is about five times faster (market and event lookups are cached, and a free start with no profitable route skips ahead an hour), so it stays usable with larger fleets. Proposals can differ slightly from before.

## 0.4.0

- Living network map: today's scheduled flights fly along great-circle routes in game time, under a day/night terminator that follows the clock and season, with a clock and airborne count. Reduced motion shows a still noon.
- Ready-made founding scenarios follow where the player is: Vietnam, Japan, Korea, Thailand, Australia/New Zealand, US, UK/Ireland and Europe each get four local hubs, detected from the time zone and browser locale; elsewhere gets global hubs (Singapore, Dubai, London, New York). The default hub follows the first scenario instead of always Hanoi.

## 0.3.0

- Automatic scheduling can rebuild the whole weekly schedule (new default) or keep the current one and only add flights. Rebuild keeps flights holding connecting tickets, flights with one-off adjustments and aircraft that cannot be rescheduled, and applies only if projected profit improves.
- After a deploy, the game loads the new version on the next visit instead of serving the cached page.
- Starting cash for a new airline is $100 million (was $500 million). Existing careers are unchanged. At the new economy's prices that buys about one new narrowbody, so early growth leans on leasing and route choice.

- Six new aircraft models: A220-100, E195-E2, 737-900ER, 767-300ER, A330-200 and 777-200ER.
- Founding draw now pairs one small regional jet with one mid-size narrowbody, so starting fleets are comparable.
- Day replay: after a day with flights is run, the map plays the day back with each aircraft flying its settled legs, a running ticket-revenue and passenger count, and pause, 1×/2×/4× and skip controls, then opens the report. It ends on the report's totals, changes no rules and no save data, and is skipped under reduced motion.
- The replay also shows that day's fog and storms with their demand effect, cancelled flights with their reason, rival aircraft when Competition is on, how full each airborne leg is, and the most profitable and weakest round trip when the day closes. It can be turned off in the settings.

## 0.2.0

- Weather per airport is complete: legs hit by fog or storms are flagged in Disruption recovery with a suggested delay, and a forecasting research branch extends the weather outlook to 4, 5 and 7 days.
- Slot auctions (opt-in): sealed bids with escrow against the two rivals, closing every seven days before the day runs, with refunds for lost bids. Existing rights are unchanged.
- Second rival hub (opt-in): after 14 days each rival may open one extra hub from its own cash and route from it.
- Both new systems take a backup when enabled and can be rolled back from the Save Manager. Careers that do not enable them are unchanged.

## 0.1.0

- `npm test` now builds the site first, so the content-security-policy test no longer needs a manual build.
- Toasts are dismissible and sit bottom-right instead of covering page content.
- A weekly reminder to export a backup, and a request for persistent browser storage.
- Dark theme that follows the system setting.
- Installable offline app: web manifest and service worker.
- `R` opens the run-day briefing.
- A visible keyboard focus ring on every interactive control.
- Storm-season market event every seventh week (deterministic, no save change); it cuts network demand for four days and can be revealed by research like other events.
- Visual refresh: pill tabs, softer cards, system font stack, gradient top bar.
- Guided mode: Headquarters tools unlock progressively (toggle in Settings).
- Ready-made scenario presets on the founding form.
- Volume control, a profit/loss sound cue after each day and an entrance animation for the day report.
- `styles.css` split into four ordered files; the built stylesheet is byte-identical.
- `npm run typecheck`: TypeScript over a growing list of JSDoc-typed modules, run in CI.
- `docs/ROADMAP.md` scopes weather per airport, slot auctions and more rival hubs.
- Weather per airport: deterministic fog (-15% demand) and storms (-45%) for routes touching an affected airport, with a three-day outlook in Strategy › Market. No save change; forecasts and settlement share the rule.
- ESLint with a small rule set, run in CI.
