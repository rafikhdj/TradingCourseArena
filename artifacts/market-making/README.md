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

`database-preflight.json` records actual REST checks: educational columns are absent (42703) and the progress table is absent (PGRST205). No SQL/admin connector or database management credential is available. **No migration or seed has been applied to the live Supabase project.** No production INSERT/UPDATE/DELETE was attempted.

Apply, in this order, in the project's Supabase SQL editor as the database owner:

1. `supabase/20261217_market_making_improvements.sql`
2. `supabase/20261217_market_making_catalog.sql`
3. `supabase/20261217_market_making_estimation_hints.sql`
4. `supabase/20261217_market_making_progress_sync.sql`

All four files are transactional and rerunnable. The schema only adds nullable educational fields and new user-owned tables/functions. Stable UUIDs plus `ON CONFLICT(id) DO NOTHING` prevent duplicate seed insertion and preserve subsequent editorial changes. The seed contains no deletions or updates to existing scenarios. After installation, assuming the audited twelve remain, the server contains **212 scenarios: 108 Facts and 104 Guesstimates**.

The app also ships the 200 additions locally. With the audited server reachable, ID-based merging exposes the same 212 scenarios before installation. If the server is unreachable, the 200 integrated scenarios remain playable. Progress is now saved durably on this device per authenticated account before any network request. A persistent outbox syncs after the schema, catalog and timestamp-aware sync RPCs are installed. Cloud failures retain local attempts and marks; the UI clearly distinguishes device storage from cloud sync. Disk failures still report a save error and offer retry. See the progress recovery follow-up below.

## Catalog provenance and quality

`scripts/build-market-making-catalog.py` regenerates `src/data/marketMakingCatalog.json` and the seed without accessing a database. Exactly **100 new Facts + 100 new Guesstimates**, with stable IDs, English questions, quotation units, level, optional hint and detailed explanation. Original questions do not duplicate the audited twelve. Different measurements of the same object (for example height versus capsule count) are separate targets, not rewritten questions.

Facts link directly to primary references: US Census historical tables, NASA, NIST, RFC Editor, IFAB, NBA, World Athletics, building operators/CTBUH, BIS, US Currency Education, EIA, Airbus, Lufthansa and Eurostar. URLs and numerical benchmarks were checked while authoring. Dates identify the measurement/base period where specified; for stable definitions and operator descriptions the date is the verification date, not a newly measured statistic. The historical Census questions explicitly use the **Vintage 2021 release's April 2020 estimates-base column**, not current revised populations. NASA diameter questions use the published equatorial diameters, not remembered mean radii. All scaled units appear in the question.

Fermi values are **authored model benchmarks**, not claimed observations or fabricated sourced statistics. Each has explicit numeric assumptions with dimensions, a worked equation, the raw result and a two-significant-digit settlement benchmark, plus a target-specific uncertainty discussion. Factor-of-two stress ranges are clearly not statistical confidence intervals. Fictional-city models, company capacity assumptions and the Amsterdam ownership model should be defended as estimates, not memorized as live data. Equations use native offline MathJax/SVG rendering and correctly typeset powers of ten. Progressive estimation hints now provide concrete numeric inputs one at a time, followed by a method for building an interval without displaying the calculated answer. The Amsterdam example starts with a dated primary population reference (941,873 residents on January 1, 2026), distinguishes the model's rounded 900,000 assumption, then reveals illustrative ownership bounds and unit conversion. Known facts and exact conversions must not be varied as if they were uncertain assumptions.

Subjects span demographics, geography, architecture, transportation, physics, astronomy, finance, commodities, energy, technology, sport, household objects, food, business and infrastructure. Fact questions are reference recall with scope/unit checks; guesstimates teach decomposition and sensitivity.

## Behavior and verification

- Strict P&L validation accepts the full calculated value or its two-decimal display, allowing only machine-precision noise. Decimal commas and decimal points work. Fair values and submitted quotes retain their useful precision when displayed, so the final P&L is computable.
- A configurable 25% random challenge is drawn before any execution, independent of fair value. A revision retains the round and cannot draw another challenge in that round. Yours buys the bid; Mine sells the ask; inclusive containment ends trading; five executions maximum. Even zero-trade games ask position and P&L.
- A confirmed quote containing fair value now immediately shows **Fair value found!** and the successful bid–ask interval, with the success retained in the final summary. This includes fair value exactly on either boundary. A pending challenge does not announce success until confirmation; the five-execution limit has its own end message and never claims an interval match. Finding the interval still leads to the position and P&L checks before completion is saved.
- Completion is recorded only after the final P&L submission. Each mounted game has one attempt token; server retries are idempotent. Replay creates a new token. Manual toggles do not invent attempts. RLS isolates authenticated users and SQL functions infer identity from `auth.uid()`; direct writes and anonymous RPCs are denied.
- The compact virtualized list combines search, category and completion filters, displays counts/attempts/dates, and prefers unplayed scenarios when requested. Remote catalog and progress reads are paginated. Existing workout navigation/completion adapters are preserved; no Daily Workout code or timer was added.

Run `npm run typecheck` and `npm test`. Tests execute the state machine, real React screen hooks/handlers with native/network adapters stubbed, all 100 Fermi formulas through the actual math renderer, and real PostgreSQL in PGlite. Database tests apply schema and seed twice over the legacy schema/data, verify all 212 rows, exercise authenticated roles/RLS, reject cross-user/direct/anonymous writes, deduplicate a retry, toggle status and record a new replay. They do not contact production.

Web and iOS Expo exports were successfully generated locally. Browser access returned “The browser access host is unavailable” and “Sky Computer Use native pipe startup failed”; no real screenshot or device layout verification could be captured. Component integration tests are not a substitute for an iPhone visual pass. These changes do not update a previously installed TestFlight binary; a new build is required.

The feature branch is based on `codex/brainteaser-details-20261212` (5870bbb), which contains the earlier local work and the integrated Daily Workouts branch. The Market Making PR targets that parent branch so its diff stays limited to this request. Nothing is merged into main.

## Progressive estimation help follow-up

The full-width **Need help estimating?** control replaces the easily missed header link. It reveals the first hint on request, then **Next hint** reveals only one additional step. The scrollable panel shows one step at a time, offers Previous/Next navigation, retains its position when collapsed, stays within a bounded height, and never submits a quote, changes a round or samples a challenge.

All 100 new guesstimates now have numeric input steps. The twelve audited legacy scenarios also have authored estimation scaffolds, clearly labeled as working models rather than verified current measurements. Facts in the new catalog retain their original scope/context hints. The game resolves help from server `hint_steps`, with integrated fallbacks for pre-migration server rows and the known legacy IDs. Custom server step arrays and independently edited text hints take precedence. Thus the hints are available in the updated app even before SQL installation. An already installed TestFlight binary still requires a new build to include the UI and local content.

The additive hints upgrade backfills only missing/empty step arrays and preserves nonempty custom arrays. It changes no scenario ID, question or settlement value. For databases that already installed the previous schema/seed, applying just the third script upgrades existing rows. It is prepared and tested locally, **not applied to production**. Regenerate all catalog/hint artifacts with the Python generator.

## Progress recovery follow-up — 2026-12-18

The reported iPhone state combined a failed cloud progress query with an active Already played filter. Unknown progress was treated as an empty record, so it hid the catalog and disabled random play. Also, each useAuth hook initially returns an unresolved user; capturing that first render incorrectly classified authenticated games as guest games.

Progress now has a per-account AsyncStorage cache and durable ordered outbox. Completions and manual marks are committed locally before cloud access, so unavailable tables, offline networking and expired sessions cannot prevent device saving. Attempt IDs deduplicate Strict Mode/retries/restarts. Disk operations are serialized independently of cloud requests, with no silent cache reset on read/parse/write failures. A failed disk write never shows a saved confirmation.

Sync pulls the user's existing cloud history, reconciles pending attempt IDs with the server completion ledger (including commits whose responses were lost), drains pending events in order, and refreshes the cloud snapshot. Requests have deadlines and use a pinned, verified account token. A mid-flight sign-in change cannot send Alice's pending results with Bob's credentials. Sync resumes on mutations, screen focus, foregrounding, manual retry and once per minute while the setup screen is focused and the app is active. The new additive sync RPCs preserve original offline completion dates, are idempotent and retain old-client compatibility. No production migration was applied during this fix; connecting Supabase is still required to activate cloud sync.

The setup screen uses device history for combined filters, counters and random preference. When history cannot even be read locally, completion filters are disabled, the catalog remains visible, and entries are shown as unknown rather than Not played. Legitimately empty filters offer Show all scenarios. The technical migration warning is replaced by a short device-storage status and a Retry sync action. Integrated scenarios can be launched before server catalog refresh finishes.

Game ownership is captured from the launch screen when known, otherwise after initial authentication resolves. A confirmed guest remains a guest for that game; changing accounts mid-game cannot credit the next account. Saving happens only at the completed-game phase. The result screen reports Saved on this device until cloud sync is confirmed. No new TestFlight build was sent.

Regression tests cover device persistence across restart, duplicate retries and replays, local writes during a stalled sync, lost responses after server commit, cloud history merge, account switching/token pinning, disk failures/corrupt caches, the exact setup-screen filter failure, empty-list recovery, delayed initial authentication and game ownership. PostgreSQL tests apply the new sync RPC migration twice and check original timestamps, idempotency and authentication/RLS.
