# JetRise

Build an airline in your browser. Start with two aircraft and one hub, open routes across a world map of about 4,000 real airports, plan the week, run the day, and grow into a global carrier.

**[Play now](https://thangldw.github.io/jetrise/)**. Free, no account, nothing to install. On a computer, tablet or phone, in Vietnamese, English or Japanese.

![Title screen: the JetRise wordmark above a 3D globe at sunrise](docs/screenshot-title.png)

## How a day goes

1. **Look.** Headquarters shows your airline live on the globe, today's forecast and what needs a decision.
2. **Plan.** Buy or lease aircraft, open routes, set fares and fill free hours in the weekly schedule.
3. **Run.** Settle one day, or up to seven. A longer run stops by itself when something needs you.
4. **Learn.** Watch the day replay on the map, see what each route earned, and reinvest.

![Headquarters: the live network on the globe, with the day's forecast and actions](docs/screenshot-headquarters.png)

## What you manage

- **Fleet.** Nineteen Airbus, Boeing and Embraer types, new, used or leased, each with its own cabin, amenities and livery. Aircraft that are grounded, worn, idle or losing money come first.
- **Network.** Demand between two airports is finite and shared by every flight on the route, so more seats are not always more money.
- **Schedule.** The whole fleet on one 168-hour axis, with flights, weekly checks and free time to scale. The automatic scheduler proposes a plan; nothing changes until you apply it.
- **Growth.** Five standing tiers with a chapter for each, 22 achievements, and occasional decisions that trade cash, wear and demand.
- **Strategy, when you want it.** Two AI rivals at three difficulty levels, contracts, market events, connecting passengers, airport slots, disruption recovery and loyalty. Each is optional.

![Schedule: every aircraft's week on one time axis, coloured by route](docs/screenshot-schedule.png)

![Network: route map with the home hub, its routes and the route panel](docs/screenshot-network.png)

Prices, demand and costs are invented for the game, not real airline data. The full rules are in [docs/GAMEPLAY.md](docs/GAMEPLAY.md).

## Your career stays on your device

There is no backend, account or telemetry. The career is saved in the browser's `localStorage`, so clearing site data deletes it. Use the Save Manager to export a backup file or move a career to another browser or device.

## Develop

Requires Node 22.18 or later, or 24.11 or later.

```sh
npm ci
npm run dev           # dev server with hot reload
npm test              # production build, then the full test suite
npm run lint
npm run typecheck
npm run build:pages   # production build in dist/client, served under /jetrise/
```

The game is a static React 19 and Vite site in plain JavaScript. The globe is drawn with WebGL2 and no 3D library, and long calculations run in a Web Worker. `main` holds the source and `gh-pages` the published site; publishing is manual and described in the development guide.

| Document | Contents |
| --- | --- |
| [Gameplay](docs/GAMEPLAY.md) | Rules, systems and what is deliberately not simulated |
| [Architecture](docs/ARCHITECTURE.md) | Code layout, state, save format and compatibility rules |
| [Design](docs/DESIGN.md) | Interface structure and visual language |
| [Development](docs/DEVELOPMENT.md) | Commands, tests and publishing |
| [Roadmap](docs/ROADMAP.md) | What is still open |
| [Airport names](docs/airport-display-names/README.md) | Sources of the localized airport names |
| [Changelog](CHANGELOG.md) | What is in the current version, 0.49.0 |

## Support

The game is free. If you enjoy it, the coffee cup on the title screen, in the top bar or in Settings opens the voluntary options (Ko-fi and a Vietnamese bank QR code).

## License and credits

Code is released under the [Apache License 2.0](LICENSE).

Airport data comes from [OurAirports](https://ourairports.com/data/) (public domain). Localized airport and city names are adapted from [GeoNames](https://www.geonames.org/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) and Wikidata (CC0). The world outline comes from [Natural Earth](https://www.naturalearthdata.com/) (public domain). Icons are [Phosphor Icons](https://phosphoricons.com/) (MIT). The interface typeface is Be Vietnam Pro ([SIL Open Font License 1.1](src/assets/fonts/OFL-be-vietnam-pro.txt)), self-hosted.

Aircraft type names are used descriptively; JetRise is not affiliated with or endorsed by any aircraft manufacturer or airline.
