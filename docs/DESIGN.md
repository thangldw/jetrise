# Interface design

This document describes the structure and conventions of the JetRise interface as it is built today.

## Principles

- **Forecast and result are separate.** Anything shown before a day is run is a forecast and is labelled as one; settled results appear only in reports and history.
- **Previews never commit.** Simulations, comparisons and proposals change nothing until the player confirms a clearly named action.
- **Costs are disclosed first.** Any action that spends money or creates a commitment shows the price and the commitment before confirmation.
- **Real facts, no decoration.** Cards show actual aircraft, routes and numbers from the career.

## Structure

A title screen opens each browser session: the wordmark above a 3D globe at sunrise, centred on the player's home (the career's hub, or the main hub of the detected market), with Continue or Found an airline, language and the support button.

In the game, the top bar is a row of floating cards: the airline mark and name, language, cash, weekday and day with week dots, a ring showing progress to the next standing tier, support, alerts, sound, settings and the run-day action. The five workspaces are a floating dock at the bottom of the screen.

| Workspace | Purpose | Opens on |
| --- | --- | --- |
| Headquarters | Priorities, forecast, finance, staff, services, growth | Overview |
| Fleet | Aircraft, cabins, amenities, livery, maintenance | Overview |
| Network | Route map, route management, new routes | Map |
| Schedule | Whole-airline 168-hour axis and optimizer; per-aircraft hourly chart | Whole airline |
| Strategy | Overview; market & rivals; contracts & goals; network & fleet; records & guide | Overview (14-day horizon and waiting decisions) |

Headquarters → Overview opens with a hero: the network on a live globe, today's forecast and the main actions. Quick search (Ctrl/Cmd+K, or the magnifier in the top bar) reaches every workspace, tool, aircraft, route and airport.

Workspaces stay mounted once visited, so unsaved drafts and searches survive switching between them during a session. Reloading the page returns to Headquarters with the saved career.

Until the first day has been run, Headquarters shows a short checklist derived from the career's state, with exactly one next action.

## Responsive behaviour

- The support button is a coffee cup without a label, as in the header of thangldw.github.io.
- Below 900px workspace tabs scroll sideways in one row.
- At 760px the top bar becomes two rows (cash and day, then controls and Run day), the dock becomes a full-width bottom navigation bar that respects the safe area, and the airline name is hidden beside its mark.
- Pages scroll with the document. Only wide charts and tables scroll horizontally inside their own area.

## Visual language

- **Palette.** Cool light surfaces, white cards with soft shadows and near-black text. Blue marks primary actions and selection; the orange gradient is reserved for Run day, the title-screen play button and the wordmark accent. Dark tokens mirror the same roles.
- **Routes.** Each route keeps one stable colour on the map and on the schedule axis. Labels on a route colour use `inkOn()`, which picks the more readable of white and near-black.
- **Airline colour.** Chosen per career; used only for identity and selection, never for primary actions.
- **Type.** Be Vietnam Pro 400 to 800, self-hosted (Latin, Latin Extended, Vietnamese). Japanese falls through to Hiragino Sans, Yu Gothic UI or Noto Sans JP on the player's system. No remote fonts are loaded.
- **Icons.** Phosphor Icons.
- **Globe.** `Globe.jsx` layers a WebGL2 earth and a 2D canvas for routes, aircraft and labels. It always sits on a dark sky, in both themes. It pauses off screen, stands still under reduced motion, and shows a short note when WebGL2 is missing.
- **Imagery.** Maps are drawn as SVG from Natural Earth coastlines: light blue sea, lifted white land, pill markers. Aircraft are vector art in the livery colour. The map is not navigation-grade; only routes and markers are interactive.

Colours and spacing are CSS custom properties in `src/styles/`; the current look lives in `05-modern.css` and `06-living.css`, which load last.

## Controls

| Need | Convention |
| --- | --- |
| Choosing from a short list | Native `select` |
| Choosing an airport | One combobox searching city, airport name, IATA code or country |
| Numeric input | Slider with a visible value; 15-minute steps for times |
| Transactions and confirmations | Native modal dialog with a title; focus returns to the opener on close |
| Destructive actions | Confirmation dialog with Cancel focused first |
| Feedback | One polite status message; validation errors stay inline beside the field |
| Save status | Hidden while healthy; a visible warning strip when saving fails |

## Accessibility

- The current destination is marked with `aria-current`, and a skip link reaches the main content.
- Navigating to a workspace moves focus to its heading.
- Invalid fields set `aria-invalid` and the first error receives focus.
- Pressing `R` outside a form field opens the run-day briefing.
- The interface follows the system light or dark setting unless the player picks one in Settings. `theme-setting.js` always writes the resolved theme to `data-theme` on the root element.
- Motion respects `prefers-reduced-motion`. Sound is off until the player turns it on; with sound on, synthesised background music plays and pauses during the day replay.
