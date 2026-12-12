# JetRise

JetRise is a single-player airline-management game that runs entirely in the browser. Found an airline, buy and configure aircraft, open routes, build a weekly timetable, then run the airline one day at a time and reinvest what it earns.

**[Play it on GitHub Pages](https://thangldw.github.io/jetrise/)**. No account, no install.

![Title screen: the JetRise wordmark over a map centred on the player's home region](docs/screenshot-title.png)

## What is in the game

- **Founding.** Start from a scenario for your own market (detected from timezone and language, with no network lookup) or pick any of about 4,000 real airports. Name the airline, choose a logo and colour, and start with $100 million and two aircraft.
- **Fleet.** Nineteen Airbus, Boeing and Embraer types to buy new, buy used or lease, each with its own cabin layout, amenities and livery. Larger types unlock as the airline grows.
- **Network.** Open routes from your hubs on a world map. Passenger demand per airport pair is finite and shared by every flight on the route; after each day the map shows what every route earned.
- **Schedule.** A repeating weekly timetable with maintenance windows. The automatic scheduler proposes fixed daily departure times that you preview before applying.
- **Operations.** Advance one day at a time: flights are settled, aircraft wear, faults ground planes, and a replay of the day plays on the map before the report opens.
- **Progression.** Five standing tiers from start-up to global carrier, a chapter for each, achievements, and occasional two-option decisions that change cash, wear or demand.
- **Strategy.** Optional layers you switch on when you want them: two AI rival airlines with three difficulty levels, contracts, market events, connecting passengers, airport slot rights, disruption recovery and customer loyalty.
- **Languages.** Vietnamese, English and Japanese, switchable at any time.

All prices, demand and operating costs are synthetic game values, not real airline data. The rivals are local AI, not other players. See [docs/GAMEPLAY.md](docs/GAMEPLAY.md) for the full rules.

![Network workspace: route map with the home hub, two routes and the route panel](docs/screenshot-network.png)

![Headquarters on day two with the first chapter and the day's forecast](docs/screenshot-headquarters.png)

## How it works

JetRise is a static React site. There is no backend, account or telemetry: the simulation runs in the browser, heavier forecasts run in a Web Worker, and the career is saved in the browser's `localStorage`. The Save Manager exports and imports a career as a JSON file, which is the only way to move it between browsers or devices.

## Run it locally

Requires Node 22.18 or later (or Node 24.11+), which Vite 8, ESLint 10 and the Babel 8 packages require.

```
npm ci
npm run dev           # Vite dev server with hot reload
npm test              # builds the Pages bundle, then node --test tests/*.test.mjs
npm run lint          # ESLint
npm run typecheck     # TypeScript check over the JSX/JS sources
npm run build:pages   # production build to dist/client, served under /jetrise/
npm run verify:pages  # checks dist/client contains only the allowed files, no source maps
npm run preview       # serves the production build locally at /jetrise/
npm run test:long-run # long-run simulation audit and report
```

Stack: React 19 and Vite 8, plain JavaScript/JSX, Phosphor icons, no backend. Current version: 0.47.0 (see [CHANGELOG.md](CHANGELOG.md)).

## Publishing

`main` holds the source; the `gh-pages` branch holds only the built site, which GitHub Pages serves. After the checks pass on a push to `main`, the site is rebuilt and committed on top of `gh-pages` (nothing is published when the output is unchanged). Manual publishing and rollback steps are in [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## Documentation

| Document | Contents |
| --- | --- |
| [docs/GAMEPLAY.md](docs/GAMEPLAY.md) | Game rules and systems, and what is deliberately not simulated |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Code layout, state model, save format and compatibility rules |
| [docs/DESIGN.md](docs/DESIGN.md) | Interface structure, visual language and interaction conventions |
| [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) | Setup, tests, long-run validation and publishing to GitHub Pages |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Engine features that shipped as opt-in layers, and what is still open |
| [docs/airport-display-names/](docs/airport-display-names/) | Sources and per-field provenance for localized airport names |
| [CHANGELOG.md](CHANGELOG.md) | What changed in each version |

## Support

The game is free. The "Fuel my next build" button on the title screen, in the top bar and in Settings opens the voluntary support options (Ko-fi and ShopeePay).

## License and credits

Code is released under the [Apache License 2.0](LICENSE).

Airport data comes from [OurAirports](https://ourairports.com/data/) (public domain). Localized airport and city names are adapted from [GeoNames](https://www.geonames.org/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) and Wikidata (CC0). The world outline comes from [Natural Earth](https://www.naturalearthdata.com/) (public domain). Icons are [Phosphor Icons](https://phosphoricons.com/) (MIT). The interface typeface is Be Vietnam Pro ([SIL Open Font License 1.1](src/assets/fonts/OFL-be-vietnam-pro.txt)), self-hosted.

Aircraft type names are used descriptively; JetRise is not affiliated with or endorsed by any aircraft manufacturer or airline.
