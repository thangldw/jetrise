# Development

## Setup

Requires Node 22.18 or later (or Node 24.11+), which Vite 8, ESLint 10 and the Babel 8 packages require.

```
npm ci
npm run dev
```

The dev server serves the game at the root path. The production build is served under `/jetrise/`.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm test` | Full test suite (Node test runner). `npm run test:pages` is an alias. |
| `npm run build:pages` | Production build to `dist/client` with base path `/jetrise/` |
| `npm run verify:pages` | Checks that `dist/client` contains only `index.html`, `manifest.webmanifest`, `sw.js`, `icon.svg` and files under `assets/`, with no source maps |
| `npm run preview` | Serves the production build locally at `/jetrise/` |
| `npm run test:long-run` | Long-run simulation matrix and report; slow |

## Tests

Tests live in `tests/*.test.mjs` and run against the rule modules directly, without a browser. A few suites render components to static markup. There is no browser end-to-end suite; check interface changes by hand in the dev server, including a narrow viewport and all three languages.

`npm run test:long-run` replays seventeen scenarios over 90 and 180 game days, saving and reloading each day, and reconciles cash, seats and demand independently of the engine. It writes its results to `design/`, which is git-ignored.

## Changing game rules

- Put rules in the plain modules under `src/`, not in components, and change state only through `transition` in `src/game.js`.
- Forecast and settlement must keep sharing one implementation.
- Follow the save compatibility rules in [ARCHITECTURE.md](ARCHITECTURE.md#compatibility-rules). A change that makes an existing save fail to load is a bug.
- Engine messages are written in Vietnamese. When you add or change one, add its English and Japanese entries to a catalog in `src/locales/`; the language tests check that the catalogs stay in step.

## Continuous integration and publishing

`.github/workflows/ci.yml` runs on every pull request and on every push to `main`: it installs dependencies, runs lint and the type check, builds the site, checks the build output and runs the test suite.

`main` holds the source. The `gh-pages` branch holds only the built site and is what GitHub Pages serves. After the checks pass on a push to `main`, the workflow rebuilds the site and commits it on top of `gh-pages`. If the build output is unchanged, nothing is published. Pages picks up the new commit within about a minute.

To publish by hand instead, from an up-to-date `main`:

```
npm ci
npm run build:pages
npm run verify:pages
npm test
git fetch origin gh-pages
git worktree add ../jetrise-pages origin/gh-pages
cd ../jetrise-pages && git rm -rq . && cp -R ../jetrise/dist/client/. . && touch .nojekyll
git add -A && git commit -m "Publish from <source sha>"
git push origin HEAD:gh-pages
cd ../jetrise && git worktree remove ../jetrise-pages
```

Never force-push `gh-pages`.

### Rollback

Revert the publication commit on `gh-pages` and push. Rolling back the site does not roll back a player's save; a career can only be restored through the Save Manager.

## Lint and tests

`npm run lint` runs ESLint with a small rule set (undefined names and obvious mistakes). `npm test` builds the site first because the content-security-policy test reads `dist/client/index.html`.

`npm run typecheck` runs TypeScript over a growing list of JavaScript modules (see `include` in `tsconfig.json`) using JSDoc types. To migrate a module, add JSDoc types, add it to `include` and make the command pass; no file renames are needed.
