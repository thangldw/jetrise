# Roadmap

What is still open. Features that have shipped are described in [GAMEPLAY.md](GAMEPLAY.md).

## Open

- **Weather that acts on its own.** Fog and storms change demand and suggest a delay in Disruption recovery, but never delay or cancel a flight unless the player starts a scenario. Doing so would change settlement and needs its own save-format decision.
- **Rivals that take the slots they win.** A rival bid can outbid the player but never changes rival cash or rights. Tying the two together would make auctions a real contest.
- **More than one extra hub per rival, and rival connecting itineraries.** Rival traffic is point-to-point today.

## Constraints for engine changes

- State changes only through `transition()`; `forecast()` and settlement must share the rule so previews never diverge.
- Any new persisted field needs a `restoreGame` validator and a migration for existing saves.
- Optional layers are off in a new career and activate with a before/after forecast and a rollback backup, like the existing strategy systems.
- Settlement must stay deterministic. Pseudo-randomness has to be derived from the day and stable ids, never `Math.random`.
- Each feature needs unit tests plus a `test:long-run` comparison against the current baseline.
