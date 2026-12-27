# Gameplay

JetRise is a single-player, browser-local airline simulation. This document describes the rules as implemented. Every price, demand figure and operating cost is a synthetic game value.

## Core loop

Found an airline → acquire and configure aircraft → open routes → plan flights and maintenance → compare decisions → run one day → read the actual results → reinvest.

Time advances only when you run a day (or several). There is no real-time clock, no offline earnings and no penalty for being away.

## Founding

- Choose a founding scenario or a home airport, then the airline name, logo and colour. Scenarios are offered for the player's market (Vietnam, Japan, Korea, Thailand, Australia, United States, United Kingdom, Europe, or a global set), detected from the browser's timezone and language without any network lookup. The registration prefix is derived from the name.
- The airline receives $100 million and two different medium-range aircraft, once.
- Before the first flight you can configure cabins, amenities and livery, and open starting routes. The game suggests up to two domestic routes and one international route, drawn from the best candidates with a seed taken from the airline, so the offer is stable within a career and differs between careers. A button redraws it, and you can also define your own.

## Fleet

Nineteen aircraft types, each with its own speed, range, seat capacity, fuel burn and price:

| Family | Types |
| --- | --- |
| Airbus | A220-100, A220-300, A320neo, A321neo, A330-200, A330-900neo, A350-900, A350-1000, A380-800 |
| Boeing | 737-800, 737-900ER, 737 MAX 8, 767-300ER, 787-8, 787-9, 777-200ER, 777-300ER |
| Embraer | E190, E195-E2 |

- **Acquisition.** New orders are delivered after two or four days. Used aircraft are available immediately and priced by age and wear. A standard lease runs 14 days with daily rent, a refundable deposit, early return and expiry.
- **Unlocks.** In careers founded from 0.23.0, larger types unlock as the airline climbs standing tiers: up to 200 cabin units at start-up, 260 as a regional airline, 350 national, 450 continental and everything at global. Older careers are not gated.
- **Limits.** The fleet, including pending deliveries, is capped at 8 aircraft at the home hub, plus 4 for each additional hub and 2 for each hangar level, up to 24. Registrations are unique and persistent.
- **Cabin.** Economy (Y), Business (J) and First (F) seat counts share the airframe's space with weights 1 / 1.8 / 4.2. The cabin plan shows the exact seats.
- **Amenities.** Sixteen packages across connectivity, entertainment, comfort and onboard service, each with an upfront cost and a per-passenger cost. A preview shows the seven-day effect before you buy.
- **Livery.** Eighteen paint schemes with a live preview.
- Aircraft can be sold or moved between hubs, but not while airborne.

## Hubs and routes

- Buy additional hubs and upgrade their hangars.
- Search airports by city, name, country or IATA code, or create a scenario airport.
- Opening a route is a purchase; it does not add flights. Routes must start at one of your hubs and be within the aircraft's range.
- Every route is flown as a round trip that returns to its departure hub.
- Demand per airport pair is finite, varies by cabin class and weekday, and is shared by all your flights on that pair in both directions. Adding capacity beyond demand produces empty seats.
- Changing fares on a route costs a fixed fee and can be done once per route per day. Fare simulations are free and never commit.
- The route finder suggests up to three new routes from your hub, range and cash. It is a bounded search, not a guaranteed optimum.

## Scheduling

- The timetable is a repeating 168-hour week with 15-minute departure times.
- You can edit one flight or the same departure on every weekday in one step.
- The game rejects collisions, out-of-range routes, flights from the wrong hub, flights during maintenance and flights past a lease's end.
- The whole-airline view draws every aircraft on one 168-hour axis with flights, weekly checks and free time to scale. Free time of three hours or more can be selected to add a flight there.
- The automatic planner compares three allocation strategies and shows a proposal. Nothing changes until you apply it. It publishes fixed timetables: one whole-hour departure per route, repeated daily or on a fixed weekday pattern, with at most 1, 2 or 3 departures per route per day (your choice, default 1) at least two hours apart. It can rebuild the whole schedule or keep existing flights. Manual scheduling is not bound by these limits.
- One-off recovery changes for a specific date are stored separately and never alter the weekly template.

## Maintenance and reliability

- Aircraft accumulate wear and service hours. Named technical faults ground an aircraft until repaired.
- Each aircraft needs a recurring five-hour weekly check; the game suggests night and weekend gaps.
- Major maintenance takes 24 hours and emergency maintenance 48 hours, limited by hangar capacity.

## Finance

- One wallet. A day cannot be run if the airline cannot afford its known costs.
- Fuel and CO2 allowances are stocked at a weighted average cost and topped up automatically for actual flights.
- Recurring costs: hub fees, payroll, staffing, training, ground and onboard service.
- Loans run 14, 28 or 56 operating days at a fixed daily rate, with a full payment table and optional partial prepayment.
- Marketing and research spending have operational effects.
- An airline with no flights left that cannot pay the day's fixed costs is insolvent. A one-time restructuring injects 15% of the starting capital; after that the only way out is to start over.
- The daily report separates profit from cash flow. Headquarters → Finance explains the change in profit between two days or two weeks, using only recorded results.

## Running a day

Before a day is run, a briefing shows the forecast, known cancellations, the cash required and the expected closing cash. Confirming it settles every flight of that day and produces the actual report. History is kept for the last 28 days.

The briefing can also run up to seven days in one go. Every day is settled exactly as if you had run it yourself, without the map replay, and the run stops after a day when: a daily decision appears, a new urgent alert is raised, the next day has more cancellations than when you started, an aircraft arrives or a lease ends, the airline is promoted, the day made a loss, or cash no longer covers the next day. A summary lists each day and the reason it stopped. Problems that already existed when you started do not stop it.

After a day with flights is settled, the map replays it before the report opens. It is a presentation of the settled result and changes nothing.

- Each aircraft flies its legs at the settled times. Ticket revenue is added, and shown at the departure airport, as each leg departs; the list under the map shows how full each airborne leg is.
- Airports with fog or a storm that day are ringed and listed with their demand effect. Flights the day cancelled are listed with the reason from their scheduled time.
- With Competition on, rival aircraft fly their own legs in a second colour. They are shown only; the counters are the player's.
- The day closes on the same revenue, passengers and profit as the report, with the most profitable and the weakest round trip of the day.
- When the replay ends, each destination on the network map shows that route's profit for the day until the next day closes.
- Pause or resume (also with Space), play at 1×, 2× or 4×, or skip to the result. The replay can be turned off in the settings and is never shown when the system asks for reduced motion or when no flight operated.

## Progression and daily decisions

- **Standing and chapters.** Airline value is cash plus the resale value of owned aircraft minus the loan balance. It ranks the airline as start-up, regional, national, continental or global carrier at 3×, 6×, 12× and 24× the starting capital. Each tier has a chapter with a short story line and objectives; reaching a new tier for the first time shows a promotion card.
- **Achievements.** Twenty-two badges derived from the career (routes, operating days, passengers, a million-dollar day, fleet size, contracts, rescues, hubs). They are recorded in the save and shown on the How to play tab.
- **Daily decisions.** From day 3, about one day in three a two-option card appears at Headquarters: for example an early fleet check, a bulk ticket block, an ad campaign, a rival fare cut, a luxury tour charter, an air show, a cabin refresh, school holidays, mechanic overtime, a pet service, a film shoot, a loyalty week, a football charter, speciality snacks, a hangar clean-up, junior wings badges, a sale-season cargo rush or a sunrise flight (twenty-one in all). Effects are immediate (cash and aircraft wear) or change network demand for a few days. They are deterministic per day and scaled to the starting capital.
- **Rival watch.** With Competition on, Headquarters lists each rival's style, current route, fare level, weekly load and profit, and rival routes appear on the network map as dotted lines.

## Optional strategy systems

These are switched on explicitly and are off in a new career. Each activation shows a before/after forecast first. Several of them change the accounting model, so the game stores a backup at activation and offers a whole-career rollback.

| System | What it adds |
| --- | --- |
| **Competition** | Two local AI rival airlines compete for the same finite demand on your first hub's routes. Passengers choose by fare, departure time, amenities and reliability. Difficulty (easy, normal, hard) is chosen once at activation and sets rival cash, reliability and how quickly rivals react. Includes a 42-day challenge with no cash reward. |
| **Contracts** | Up to three offers per seven-day cycle on routes you own, with standard or negotiated terms. Contract passengers take Economy seats first; a bonus is paid at 90% completion or a penalty at the deadline. |
| **Weather** | Deterministic fog and storms per airport and day scale demand on every route touching that airport. A three-day outlook is shown in Strategy › Market; a forecasting research branch extends it to 4, 5 and 7 days. In Disruption recovery, legs hit by bad weather are flagged and suggest a delay (1 h fog, 3 h storm). |
| **Market events** | Announced tourism, fuel and low-season events lasting four days; every seventh week is a storm-season event that cuts demand. Paying for research reveals the exact effect in advance. |
| **Economic cycle** | Careers founded from 0.7.0 move through four-week phases (stable, boom, slowdown, recession) that scale network demand and fuel price. The first four weeks are stable; the next phase is announced during the last seven days. Older careers keep a flat economy. |
| **Crew hours** | Careers founded from 0.10.0 size pilot demand by the busiest weekday of the weekly schedule: two pilots per flight, at most nine block hours each per day, plus a 10% reserve. Older careers keep four pilots per aircraft. Shortfalls are paid as agency crew at 1.7× salary. |
| **Disruption recovery** | For a forecast cancellation you can swap aircraft, delay, lease a short-term replacement or cancel with passenger compensation, and compare the outcomes first. |
| **Per-leg ledger** | Accounts for each flight leg separately, with ticket cash recognised at departure. Required by the systems below. |
| **Connections** | Sells one-stop journeys across your network, including overnight and across the week boundary, with one fare split between both legs. |
| **Advance sales** | Sells direct tickets up to six days ahead, capped at 40% of seats, at fares locked on the day of sale. Schedule changes after that require explicit refunds. |
| **Airport slot rights** | Three chosen airports get a finite number of movements per hour, shared with the rivals. Rights are bought per weekday and hour and carry upkeep. |
| **Rival network growth** | Rivals lease additional aircraft and open additional routes from their own cash, within fixed limits. |
| **Slot auctions** | Optional on top of airport slot rights. New rights are won with sealed bids instead of bought at a fixed price: the bid is escrowed, bids close every seven days before the day runs, a winner pays the clearing price (the reserve or the highest rival bid) and a loser is refunded. Bids move in steps of $50 between the $500 reserve and $5,000. Rights you already hold are unchanged. |
| **Second rival hub** | Optional on top of rival network growth. After 14 days each rival may open one second hub from its own cash ($250,000, kept above its reserve and a $500,000 buffer), then considers routes from it. Rival traffic stays point-to-point. |
| **Positioning and loyalty** | Three service positions with different costs and passenger appeal, branched research projects, and aggregate customer loyalty by segment. |

## Guidance and review tools

- **Strategy overview.** The Strategy office opens on the next 14 days: forecast operating profit for seven of them, plus the economic phase, market events, contracts and offers, and aircraft leases. An event shows its range until it starts or is researched. Below it are the decisions that are waiting: flights at risk, contracts falling short, claimable rewards, open offers, events and phase changes.
- **How to play.** Strategy › Records & guide › How to play has the four-step game loop with the next step highlighted and what each tab is for. The achievement board is under Goals.
- **Campaign.** Six chapters, from the first flight to operating two hubs, with one-time cash rewards totalling $450,000.
- **Alert center.** One list of maintenance, slot, connection and lease-expiry issues that need attention. It is read-only.
- **Decision comparison.** Compares up to four alternatives (fare, frequency, lease or route) against the current plan over a simulated week, then applies the chosen one in a single step.
- **Weekly recap.** Aggregates actual results by game week and lets you set one optional goal. Goals carry no reward.
- **Decision log.** The last 40 decisions with a seven-day review.

## Saves

The career is stored in the browser. The Save Manager can export it to a file, preview and import a file, restore the previous save, and restart while keeping an archive of the old career. Nothing is uploaded anywhere. See [ARCHITECTURE.md](ARCHITECTURE.md#saves) for the format.

## What is not simulated

- Other human players, accounts, cloud saves or any online service.
- Real traffic, fares or airline economics; there is no external data feed.
- Airport closures. Weather changes demand and suggests delays in Disruption recovery, but it never cancels or delays a flight on its own. Disruption scenarios are started by the player.
- Rival connecting itineraries, including from a rival's second hub.

Balance has been checked for accounting consistency by automated long-run simulations, not tuned through human playtesting.
