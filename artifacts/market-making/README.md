# Market Making delivery — 2026-12-17

## Database audit and deployment status

The live read-only REST snapshot contained **12 scenarios: 8 Facts and 4 Guesstimates**. There were no exact normalized title or question duplicates. All twelve lacked hint, explanation, difficulty, source and reference-date columns. Numeric quotation units are internally consistent with the stored values; however, several questions need tighter scope:

- **Coffee Production (63 million 60 kg bags):** no crop year or reporting body. Annual production varies; this cannot be treated as a timeless fact.
- **Amazon River (6,400 km):** source, headwater and route definitions are missing. Published length estimates differ. Keep as an approximate legacy benchmark, not an exact measurement.
- **Fort Knox Gold (4,580 tonnes):** no inventory date; the approximate stored mass needs a dated Treasury reference. This is a historical inventory target, not a population-times-rate Fermi model.
- **Louvre Visitors (9.6 million, 2019):** year and units are specified, but this is an observed historical attendance question classified as a Guesstimate. No derivation/source is supplied.
- **Great Pyramid (146 m), Everest (8,849 m), High Roller (168 m):** rounded benchmarks, not engineering precision. Pyramid is explicitly original height; Everest should specify snow-covered summit and vertical datum before a more precise value is substituted.
- **Eiffel Tower (330 m):** height-to-tip definition is present; the antenna-height epoch still needs a source.
- **Golden Gate (2,737 m):** total bridge length, not main span. **Trans-Siberian (9,289 km):** specify the Moscow–Vladivostok itinerary. **Lake Baikal (1,642 m):** maximum depth, not average depth. These scopes must be retained when sourcing them.
- **Ostrich (70 km/h):** peak versus sustained speed and observation conditions are unspecified.

Existing rows, IDs, values and user data were deliberately preserved. These twelve rows remain playable and explicitly show that an educational explanation is unavailable; they have **not** been silently presented as newly verified or rewritten content.

`database-preflight.json` records actual REST checks: educational columns are absent (42703) and the progress table is absent (PGRST205). No SQL/admin connector or database management credential is available. **Neither migration nor seed has been applied to the live Supabase project.** No production INSERT/UPDATE/DELETE was attempted.

Apply, in this order, in the project's Supabase SQL editor as the database owner:

1. `supabase/20261217_market_making_improvements.sql`
2. `supabase/20261217_market_making_catalog.sql`

Both files are transactional and rerunnable. The schema only adds nullable educational fields and new user-owned tables/functions. Stable UUIDs plus `ON CONFLICT(id) DO NOTHING` prevent duplicate seed insertion and preserve subsequent editorial changes. The seed contains no deletions or updates to existing scenarios. After installation, assuming the audited twelve remain, the server contains **212 scenarios: 108 Facts and 104 Guesstimates**.

The app also ships the 200 additions locally. With the audited server reachable, ID-based merging exposes the same 212 scenarios before installation. If the server is unreachable, the 200 integrated scenarios remain playable. Saving these new IDs requires **both** SQL files; the UI reports saving failures and offers retry. It never fabricates a persisted completion. No offline progress queue is implemented.

## Catalog provenance and quality

`scripts/build-market-making-catalog.py` regenerates `src/data/marketMakingCatalog.json` and the seed without accessing a database. Exactly **100 new Facts + 100 new Guesstimates**, with stable IDs, English questions, quotation units, level, optional hint and detailed explanation. Original questions do not duplicate the audited twelve. Different measurements of the same object (for example height versus capsule count) are separate targets, not rewritten questions.

Facts link directly to primary references: US Census historical tables, NASA, NIST, RFC Editor, IFAB, NBA, World Athletics, building operators/CTBUH, BIS, US Currency Education, EIA, Airbus, Lufthansa and Eurostar. URLs and numerical benchmarks were checked while authoring. Dates identify the measurement/base period where specified; for stable definitions and operator descriptions the date is the verification date, not a newly measured statistic. The historical Census questions explicitly use the **Vintage 2021 release's April 2020 estimates-base column**, not current revised populations. NASA diameter questions use the published equatorial diameters, not remembered mean radii. All scaled units appear in the question.

Fermi values are **authored model benchmarks**, not claimed observations or fabricated sourced statistics. Each has explicit numeric assumptions with dimensions, a worked equation, the raw result and a two-significant-digit settlement benchmark, plus a target-specific uncertainty discussion. Factor-of-two stress ranges are clearly not statistical confidence intervals. Fictional-city models, company capacity assumptions and the Amsterdam ownership model should be defended as estimates, not memorized as live data. Equations use native offline MathJax/SVG rendering and correctly typeset powers of ten. Hints contain reasoning directions and factor names, without the numerical assumptions or answer.

Subjects span demographics, geography, architecture, transportation, physics, astronomy, finance, commodities, energy, technology, sport, household objects, food, business and infrastructure. Fact questions are reference recall with scope/unit checks; guesstimates teach decomposition and sensitivity.

## Behavior and verification

- Strict P&L validation accepts the full calculated value or its two-decimal display, allowing only machine-precision noise. Decimal commas and decimal points work. Fair values and submitted quotes retain their useful precision when displayed, so the final P&L is computable.
- A configurable 25% random challenge is drawn before any execution, independent of fair value. A revision retains the round and cannot draw another challenge in that round. Yours buys the bid; Mine sells the ask; inclusive containment ends trading; five executions maximum. Even zero-trade games ask position and P&L.
- Completion is recorded only after the final P&L submission. Each mounted game has one attempt token; server retries are idempotent. Replay creates a new token. Manual toggles do not invent attempts. RLS isolates authenticated users and SQL functions infer identity from `auth.uid()`; direct writes and anonymous RPCs are denied.
- The compact virtualized list combines search, category and completion filters, displays counts/attempts/dates, and prefers unplayed scenarios when requested. Remote catalog and progress reads are paginated. Existing workout navigation/completion adapters are preserved; no Daily Workout code or timer was added.

Run `npm run typecheck` and `npm test`. Tests execute the state machine, real React screen hooks/handlers with native/network adapters stubbed, all 100 Fermi formulas through the actual math renderer, and real PostgreSQL in PGlite. Database tests apply schema and seed twice over the legacy schema/data, verify all 212 rows, exercise authenticated roles/RLS, reject cross-user/direct/anonymous writes, deduplicate a retry, toggle status and record a new replay. They do not contact production.

Web and iOS Expo exports were successfully generated locally. Browser access returned “The browser access host is unavailable” and “Sky Computer Use native pipe startup failed”; no real screenshot or device layout verification could be captured. Component integration tests are not a substitute for an iPhone visual pass. These changes do not update a previously installed TestFlight binary; a new build is required.

The feature branch is based on `codex/brainteaser-details-20261212` (5870bbb), which contains the earlier local work and the integrated Daily Workouts branch. The Market Making PR targets that parent branch so its diff stays limited to this request. Nothing is merged into main.
