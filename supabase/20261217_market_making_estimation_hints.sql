-- Add concrete progressive hints without changing settlement values or custom hints.
-- Run after the schema + catalog; also upgrades installations that ran the earlier seed.
BEGIN;
ALTER TABLE public.market_making_scenarios ADD COLUMN IF NOT EXISTS hint text,
 ADD COLUMN IF NOT EXISTS hint_steps text[];
WITH patches AS (
 SELECT * FROM jsonb_to_recordset($hints$[
  {
    "id": "4d32eb2f-f260-50ef-93ae-b32506eacf8b",
    "hint_steps": [
      "Start with the population: Amsterdam O&S reports **941,873 residents on January 1, 2026**, or roughly 940,000. [Population source](https://onderzoek.amsterdam.nl/publicatie/ontwikkelingen-in-amsterdam-2026). For this training model we use a coarser **900,000-resident** working assumption. Do not mix the municipality with the much larger metropolitan area.",
      "Next estimate bicycle ownership. Some residents own none, others own several. Try **0.8 to 1.6 privately owned bicycles per resident** as low/high modeling assumptions. Include children and unused spare bicycles; exclude visitors' rental fleets from this question.",
      "Use **bicycles = residents × bicycles per resident**. Multiply the population by each ownership assumption to construct your own interval. The question asks for **million bicycles**, so divide each result by 1,000,000. Then choose a central estimate and a quote that respects your maximum spread. The interval is a reasoning aid, not the game's allowed bid–ask width."
    ],
    "previous_hint": "Build a dimensional model from residents, bicycles per resident. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "8eca8ac9-62a5-524f-a78e-55c0252eb611",
    "hint_steps": [
      "Start with **residents = 1,000,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **school-age fraction = 0.16**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be children. Age structure varies substantially; students who commute into the city are excluded. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from residents, school-age fraction. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "cbc3fd6d-ed16-5f9a-bc31-1b976d8b409f",
    "hint_steps": [
      "Start with **residents = 3,000,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **households per resident = 0.4**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000000 to quote in million households. The reciprocal household-size assumption excludes vacant properties and institutional housing. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from residents, households per resident. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "a0187b51-a289-5047-8fb7-21cbc5f72a16",
    "hint_steps": [
      "Start with **enrolled students = 30,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **weekday attendance fraction = 0.65**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be students per weekday. Hybrid learning, course timetables and holidays make attendance lower than enrollment. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from enrolled students, weekday attendance fraction. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "3d054cf2-3f80-5a54-b67a-9f4dd12ba673",
    "hint_steps": [
      "Start with **residents = 2,000,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **employed fraction = 0.5**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **on-site fraction = 0.7**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be commuters per weekday. Employment share and remote work compound; this counts people, not return journeys. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from residents, employed fraction, on-site fraction. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "0af4df84-780f-5498-bcb4-b1f188df0c14",
    "hint_steps": [
      "Start with **buses per hour = 30**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **usable passengers per bus = 80**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **load fraction = 0.75**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be passengers per hour. Dwell time and uneven loads can reduce realized capacity below this planning estimate. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from buses per hour, usable passengers per bus, load fraction. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "ce5bfacb-320f-5ae8-91eb-67c2e24e7128",
    "hint_steps": [
      "Start with **runways = 2**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **movements per runway hour = 35**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **active hours = 18**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be movements per day. Weather, spacing and peak scheduling constrain runway throughput; one landing is one movement. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from runways, movements per runway hour, active hours. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "e9aa7b33-689e-51b1-8ab5-5b5897483b40",
    "hint_steps": [
      "Start with **daily passenger trips = 120,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **vehicle trips per passenger trip = 1**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **vehicle days per trip = 0.04**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be taxis. The last factor assumes 25 trips per taxi-day including idle time; pooling is excluded. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from daily passenger trips, vehicle trips per passenger trip, vehicle days per trip. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "9ecc1fe8-ed03-5090-ba99-85c710e248a5",
    "hint_steps": [
      "Start with **lines = 8**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **trains per line day = 80**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **passengers per train = 350**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be boardings per weekday. A transfer can count twice, so boardings differ from unique riders. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from lines, trains per line day, passengers per train. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "8cf3be8c-87de-5d8d-959f-6224d535fb22",
    "hint_steps": [
      "Start with **berths = 4**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **crane moves per berth hour = 75**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **operating hours = 6,000**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **TEU per move = 1.5**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000000 to quote in million TEU per year. Crane productivity and ship availability determine realized utilization; TEU is not a physical box count. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from berths, crane moves per berth hour, operating hours, TEU per move. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "e1d253e3-4a67-51ae-bcb1-a889bf4c6014",
    "hint_steps": [
      "Start with **seconds per hour = 3,600**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **vehicles per headway second = 0.5**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be vehicles per hour. A two-second average headway is an assumption; junctions and congestion reduce flow. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from seconds per hour, vehicles per headway second. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "7f8b75c7-adfd-59ff-98a6-08d1fc86d5f9",
    "hint_steps": [
      "Start with **aircraft = 40**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **seats = 180**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **flights per aircraft day = 4**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **flight kilometers = 1,200**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **days = 350**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000000000 to quote in billion seat-kilometers. This is offered capacity, not passengers or revenue passenger-kilometers; maintenance is reflected in active days. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from aircraft, seats, flights per aircraft day, flight kilometers, days. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "ec17262a-3583-578c-ac62-64d6cff7db30",
    "hint_steps": [
      "Start with **docks = 30**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **average occupied fraction = 0.6**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **rentals per available bike day = 5**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be rentals per day. Availability varies by time; rebalancing and empty docks make the steady-state model approximate. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from docks, average occupied fraction, rentals per available bike day. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "1c7269d9-3a1b-5f4f-ac5c-19f052da82be",
    "hint_steps": [
      "Start with **office floors = 40**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **workers per floor = 80**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **arriving fraction = 0.85**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be passenger journeys. Walking to low floors and staggered arrivals reduce the concentrated elevator demand. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from office floors, workers per floor, arriving fraction. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "6b30817e-515f-5c82-b90d-249b6183f940",
    "hint_steps": [
      "Start with **perimeter meters = 160**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **height meters = 120**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **glazed fraction = 0.7**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be square meters. Recesses and opaque panels change the facade ratio; roof glazing is excluded. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from perimeter meters, height meters, glazed fraction. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "8e64632d-68cb-541e-ba19-ebed7bf338fa",
    "hint_steps": [
      "Start with **floor area square meters = 10,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **equivalent concrete depth meters = 0.3**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be cubic meters. Equivalent depth aggregates slabs, columns and walls; foundations can add materially. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from floor area square meters, equivalent concrete depth meters. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "a9e02fc6-24f9-5f3f-bfaf-3d6353ae4506",
    "hint_steps": [
      "Start with **galleries = 30**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **usable wall meters per gallery = 35**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **paintings per wall meter = 0.5**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be paintings. Large canvases, doors and spacing dominate; stored works are excluded. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from galleries, usable wall meters per gallery, paintings per wall meter. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "db67c374-9339-5e1b-8559-5729509d6e19",
    "hint_steps": [
      "Start with **length meters = 25**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **width meters = 12**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **average depth meters = 1.6**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be cubic meters. Use average depth when the bottom slopes; reserve tanks and overflow channels are excluded. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from length meters, width meters, average depth meters. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "fce9bcc8-6189-5efe-9cdb-6e8900843f0b",
    "hint_steps": [
      "Start with **area square meters = 100,000,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **rain depth meters = 0.02**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000000 to quote in million cubic meters. This is precipitation volume, not collectible runoff; infiltration and drainage losses come later. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from area square meters, rain depth meters. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "7fd6cc2e-6560-5680-a6b6-971fdb1131f1",
    "hint_steps": [
      "Start with **capacity amp-hours = 4.5**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **nominal volts = 3.8**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be watt-hours. Voltage varies during discharge; usable delivered energy is lower after conversion losses. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from capacity amp-hours, nominal volts. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "ee2e7007-a1f2-5165-8e72-39e369c021b7",
    "hint_steps": [
      "Start with **steps = 10,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **meters per step = 0.75**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000 to quote in kilometers. Stride length varies with height and walking style; a step is not a full two-step stride. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from steps, meters per step. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "50448292-83b1-5421-9c55-a7b7c4134994",
    "hint_steps": [
      "Start with **distance kilometers = 6,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **milliseconds per kilometer = 0.003333**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be milliseconds. Fiber refractive index and routing make actual network latency higher; this is a physical lower-bound model. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from distance kilometers, milliseconds per kilometer. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "72fdf587-ec3d-5739-83c7-3b883ddea7ab",
    "hint_steps": [
      "Start with **mass kilograms = 1,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **gravity meters per second squared = 9.8**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **height meters = 30**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000 to quote in kilojoules. Motor efficiency and counterweights change purchased electrical energy; this is mgh only. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from mass kilograms, gravity meters per second squared, height meters. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "ccad507e-27d9-5397-802e-96e780dabb3b",
    "hint_steps": [
      "Start with **ATMs = 800**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **withdrawals per ATM day = 100**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **euros per withdrawal = 80**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000000 to quote in million euros per day. Transaction frequency varies sharply between city centers and rural machines. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from ATMs, withdrawals per ATM day, euros per withdrawal. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "f9ec8e37-7eb7-594f-84b6-1f48aed584a5",
    "hint_steps": [
      "Start with **annual card sales euros = 500,000,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **effective fee fraction = 0.008**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000000 to quote in million euros per year. Interchange, scheme and acquiring fees vary; fixed per-transaction charges are compressed into the effective rate. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from annual card sales euros, effective fee fraction. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "4ba2794e-c99e-52a8-9584-0fe3a0e40da2",
    "hint_steps": [
      "Start with **trades = 200,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **euros notional per trade = 1,000**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **retained spread fraction = 0.0002**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be euros. This ignores hedging, rebates and adverse selection; gross spread is not net profit. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from trades, euros notional per trade, retained spread fraction. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "3e4d2cd3-a96f-5e67-a040-3d4f56f9a900",
    "hint_steps": [
      "Start with **average loan balance euros = 200,000,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **annual interest fraction = 0.06**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000000 to quote in million euros per year. Defaults, amortization and funding cost are excluded; use average rather than closing balance. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from average loan balance euros, annual interest fraction. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "17a17303-5049-5dbf-99fb-d90101407c91",
    "hint_steps": [
      "Start with **active symbols = 2,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **messages per symbol second = 5**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **trading seconds = 23,400**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000000 to quote in million messages per day. Activity is concentrated in busy names and open/close bursts; the average is deliberately simplified. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from active symbols, messages per symbol second, trading seconds. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "20b2b41e-f668-5ee6-9616-5ba442663962",
    "hint_steps": [
      "Start with **employees = 12,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **average salary euros = 50,000**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **contribution fraction = 0.05**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000000 to quote in million euros per year. Salary dispersion and participation matter; employer matching is excluded. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from employees, average salary euros, contribution fraction. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "38b78dcf-483d-53bc-b092-829803863674",
    "hint_steps": [
      "Start with **positions = 1,500**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **average shares per position = 800**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **average euros per share = 40**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000000 to quote in million euros. Gross notional ignores offsets and says little about factor-adjusted risk; no VaR claim is made. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from positions, average shares per position, average euros per share. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "52598b67-757f-5dac-bdd5-fa7027e0b098",
    "hint_steps": [
      "Start with **average assets euros = 8,000,000,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **annual fee fraction = 0.004**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000000 to quote in million euros per year. Performance fees and rebates are excluded; average assets can differ from year-end assets. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from average assets euros, annual fee fraction. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "9722893d-d32e-5bd0-b216-40fb7dd1917f",
    "hint_steps": [
      "Start with **lamps = 20**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **watts per lamp = 8**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **hours per day = 3**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **days = 365**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000 to quote in kilowatt-hours per year. Not every lamp operates simultaneously; the daily use assumption is an effective average. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from lamps, watts per lamp, hours per day, days. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "3e0ee1cc-c670-51e0-a5de-1fbdab2352c3",
    "hint_steps": [
      "Start with **rated megawatts = 5**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **hours = 8,760**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **capacity factor = 0.4**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000 to quote in gigawatt-hours per year. Capacity factor includes wind availability and outages; nameplate output is not sustained output. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from rated megawatts, hours, capacity factor. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "c9386f80-8ee8-5beb-ac4e-62ffeb48777c",
    "hint_steps": [
      "Start with **rated kilowatts = 6**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **annual equivalent full-power hours = 1,100**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be kilowatt-hours per year. Location, shading and orientation drive equivalent hours; storage does not create generation. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from rated kilowatts, annual equivalent full-power hours. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "85262bb5-3e3c-5b68-b514-537a44be3d4e",
    "hint_steps": [
      "Start with **kilometers per day = 220**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **kilowatt-hours per kilometer = 1.2**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be kilowatt-hours per day. Heating, air conditioning and passenger loads matter; charger losses are excluded. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from kilometers per day, kilowatt-hours per kilometer. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "8d5ae36f-4877-558a-b4a8-86f2a0f48d0a",
    "hint_steps": [
      "Start with **tanks = 10**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **radius meters = 20**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **usable height meters = 15**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Repeated radius/speed factors must be squared. Use pi for a cylinder cross-section. Divide the product by 1000 to quote in thousand cubic meters. Use radius rather than diameter; safe operating headroom is absorbed in usable height. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from tanks, radius meters, usable height meters. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "a1d96091-cd8e-581d-a937-9c5c9ba9df9a",
    "hint_steps": [
      "Start with **IT megawatts = 10**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **hours = 8,760**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **PUE = 1.4**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000 to quote in gigawatt-hours per year. PUE adds cooling and power overhead; do not multiply by utilization again if IT load is already actual. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from IT megawatts, hours, PUE. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "18905b23-4dba-5e0f-8066-715d3a05c809",
    "hint_steps": [
      "Start with **average refrigeration kilowatts = 60**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **hours = 8,760**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000 to quote in megawatt-hours per year. Average electrical demand already includes cycling; multiplying by nameplate capacity would overstate use. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from average refrigeration kilowatts, hours. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "80ae01d8-07c8-5ab0-867f-2eb577ed725b",
    "hint_steps": [
      "Start with **steel tonnes per year = 800,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **megawatt-hours per tonne = 0.5**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000 to quote in gigawatt-hours per year. Scrap quality and furnace practice vary; upstream energy and rolling are excluded. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from steel tonnes per year, megawatt-hours per tonne. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "9f5ed2ab-f96e-53ee-a916-84b7da96b30a",
    "hint_steps": [
      "Start with **hours = 2**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **seconds per hour = 3,600**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **megabits per second = 5**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **bytes per bit = 0.125**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000 to quote in gigabytes. Compression and adaptive quality vary; decimal GB is used rather than GiB. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from hours, seconds per hour, megabits per second, bytes per bit. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "ea0f593a-9276-5eaf-aaef-0206bb715ae0",
    "hint_steps": [
      "Start with **photos = 10,000,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **megabytes per photo = 4**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000000 to quote in terabytes. File sizes vary with resolution and format; backups and metadata are excluded. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from photos, megabytes per photo. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "fddea0c6-291b-5b40-9faa-347bfc909c40",
    "hint_steps": [
      "Start with **daily active users = 500,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **messages per user = 20**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **requests per message = 1.5**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000000 to quote in million requests per day. Delivery, typing and polling architecture change the requests-per-message factor. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from daily active users, messages per user, requests per message. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "7f0d71e7-ec09-5e89-8b48-4507a7a00151",
    "hint_steps": [
      "Start with **arrivals per minute = 4,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **average session minutes = 6**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be sessions. Little's law assumes approximate steady flow; inactive browser tabs should not count as active sessions. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from arrivals per minute, average session minutes. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "573e2060-e2b8-58d9-8d52-87391f003b9c",
    "hint_steps": [
      "Start with **clock gigahertz = 3**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **instructions per cycle = 2**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be billion instructions per second. Instructions per cycle are workload-dependent; this is not a benchmark or floating-point throughput claim. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from clock gigahertz, instructions per cycle. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "ca14b7bf-4b74-5b4f-9252-c9f40aa430a4",
    "hint_steps": [
      "Start with **terabytes = 10**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **bits per byte = 8**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **seconds per terabit at one gigabit per second = 1,000**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **hours per second = 0.0002778**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be hours. Protocol overhead and source-disk speed extend the ideal transfer duration; decimal units are assumed. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from terabytes, bits per byte, seconds per terabit at one gigabit per second, hours per second. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "b3768503-8f7e-5e7f-9163-79b8f85107c7",
    "hint_steps": [
      "Start with **sensors = 50,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **reports per day = 1,440**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **bytes per report = 100**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000000000 to quote in gigabytes per day. This counts payload only; headers, retries and replication add overhead. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from sensors, reports per day, bytes per report. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "80f47d12-db35-5825-a594-f42b6c07a525",
    "hint_steps": [
      "Start with **possible PINs = 1,000,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **average search fraction = 0.5**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **seconds per guess = 0.01**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **minutes per second = 0.01667**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be minutes. This is an offline toy model; real authentication rate limits invalidate the assumed guess rate. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from possible PINs, average search fraction, seconds per guess, minutes per second. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "871bfeaf-fc1a-59f3-8a70-6b851cdd915f",
    "hint_steps": [
      "Start with **spectators = 50,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **buying fraction = 0.6**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **servings per buyer = 1.5**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be servings per match. Weather and concession queues shift consumption; staff and hospitality packages are excluded. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from spectators, buying fraction, servings per buyer. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "5f297384-d365-5b29-94c3-9fb2a2e114e0",
    "hint_steps": [
      "Start with **runners = 30,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **station visits per runner = 10**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **liters per visit = 0.15**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be liters. Wastage and weather can dominate procurement; this estimates consumed dispensed servings only. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from runners, station visits per runner, liters per visit. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "ba205c55-80de-52f9-8b08-8d0d0453e861",
    "hint_steps": [
      "Start with **courts = 12**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **sessions per court day = 6**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **days = 300**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **new balls per session = 3**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be balls per year. Reuse policies and coaching baskets change demand; the model assumes a new can every session. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from courts, sessions per court day, days, new balls per session. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "01ec1b50-a67a-5191-a712-37f976fda92c",
    "hint_steps": [
      "Start with **chairs per minute = 8**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **seats per chair = 6**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **minutes = 60**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **occupancy = 0.85**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be passengers per hour. Loading gaps and stops make realized flow lower than mechanical capacity. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from chairs per minute, seats per chair, minutes, occupancy. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "9f6c35cd-9ac4-5c26-b865-a2a28cb33885",
    "hint_steps": [
      "Start with **turf hectares = 40**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **square meters per hectare = 10,000**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **applied depth meters = 0.004**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be cubic meters per day. Rainfall, evapotranspiration and turf choice drive need; this is applied water, not all course water use. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from turf hectares, square meters per hectare, applied depth meters. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "ef8c6a87-82bf-5d4b-9d2f-76c60e640789",
    "hint_steps": [
      "Start with **events = 80**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **seats = 12,000**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **sold fraction = 0.85**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **average euros per ticket = 60**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000000 to quote in million euros per season. Promoter splits, taxes and complimentary seats reduce retained revenue. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from events, seats, sold fraction, average euros per ticket. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "ce69aa1e-8bc2-5f5e-8411-e5966526ff13",
    "hint_steps": [
      "Start with **employees = 200**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **working days = 220**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **sheets per employee day = 8**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be sheets per year. Digital workflows and two-sided printing affect sheets versus printed pages. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from employees, working days, sheets per employee day. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "73665d2b-36ef-511b-8e97-8c3d59bd007a",
    "hint_steps": [
      "Start with **jar liters = 5**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **bulk kilograms per liter = 0.8**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **fill fraction = 0.95**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be kilograms. Bulk density includes gaps between grains; do not substitute the density of solid rice material. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from jar liters, bulk kilograms per liter, fill fraction. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "f2f730d0-d4ac-52db-9247-631398589a64",
    "hint_steps": [
      "Start with **usable liters = 40**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **occupied book fraction = 0.7**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **book kilograms per liter = 0.7**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be kilograms. Paper density, binding and packing gaps vary; the box itself is excluded. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from usable liters, occupied book fraction, book kilograms per liter. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "8beb7c50-197c-5586-a481-621c52dabc14",
    "hint_steps": [
      "Start with **paintable wall square meters = 180**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **coats = 2**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **liters per square meter per coat = 0.1**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be liters. Surface porosity and coverage rates dominate; ceilings and doors are excluded. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from paintable wall square meters, coats, liters per square meter per coat. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "81d36c75-ef8a-5f1f-93ff-2a7550cb53a8",
    "hint_steps": [
      "Start with **loads per week = 5**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **liters per load = 50**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be liters per week. Machine efficiency and selected programs matter; household showers are excluded. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from loads per week, liters per load. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "afef3e7d-ea1e-5e4c-80bb-3655adb726a4",
    "hint_steps": [
      "Start with **people = 2**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **cups per person day = 2**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **grams per cup = 12**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **days = 365**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000 to quote in kilograms per year. Brewing method and dose alter consumption; this counts dry input, not beverage mass. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from people, cups per person day, grams per cup, days. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "bdd808cc-7743-5ae2-8a48-c8c0ec572a94",
    "hint_steps": [
      "Start with **residents = 1,000,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **kilograms per resident day = 0.15**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000 to quote in tonnes per day. Diet and visitors shift demand; retail waste is excluded from consumption. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from residents, kilograms per resident day. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "7376d12b-fede-5133-9bb6-36e272d329c1",
    "hint_steps": [
      "Start with **covers per day = 300**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **days = 7**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **fries ordering fraction = 0.6**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **raw kilograms per portion = 0.25**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be kilograms per week. Peeling losses and portion size are absorbed in raw input per portion. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from covers per day, days, fries ordering fraction, raw kilograms per portion. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "34d86bb9-4538-5c79-9996-f3044e5900a5",
    "hint_steps": [
      "Start with **bottles per minute = 200**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **liters per bottle = 1**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **minutes = 480**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **uptime = 0.85**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000 to quote in thousand liters per shift. Cleaning and changeovers reduce uptime; line speed is not guaranteed output. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from bottles per minute, liters per bottle, minutes, uptime. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "bab2a908-6263-555e-884b-98811ddd98eb",
    "hint_steps": [
      "Start with **residents = 600,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **kilograms waste per resident day = 0.2**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000 to quote in tonnes per day. Definitions of edible versus inedible waste differ; commercial food waste is excluded. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from residents, kilograms waste per resident day. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "51e3283a-8eeb-5730-85f6-ea01efac3c95",
    "hint_steps": [
      "Start with **loaves per batch = 120**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **batches per hour = 2**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **hours = 10**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **utilization = 0.8**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be loaves per day. Proofing and loading can bottleneck the oven; sales demand may be lower than capacity. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from loaves per batch, batches per hour, hours, utilization. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "530675df-3f09-5312-ba5d-975759509271",
    "hint_steps": [
      "Start with **produce tonnes sold per week = 15**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **weeks = 52**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **spoilage tonnes per sold tonne = 0.06**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be tonnes per year. The waste ratio is expressed relative to sold mass, not purchased mass; confusing these changes the result. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from produce tonnes sold per week, weeks, spoilage tonnes per sold tonne. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "639ae56d-234d-5c87-b992-e521527e75cb",
    "hint_steps": [
      "Start with **brews per week = 5**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **hectoliters per brew = 30**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **weeks = 48**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **packaging yield = 0.9**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be hectoliters per year. Fermentation capacity can be the bottleneck; packaging losses reduce saleable output. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from brews per week, hectoliters per brew, weeks, packaging yield. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "8b2bbbcc-c07d-59fa-9442-a8cd9853773a",
    "hint_steps": [
      "Start with **pizzas per day = 250**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **days = 30**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **cheese kilograms per pizza = 0.12**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be kilograms per month. Menu mix and topping policies matter; cheese used in non-pizza dishes is excluded. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from pizzas per day, days, cheese kilograms per pizza. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "cbfc02e7-b486-5bcc-bb54-69aae837f096",
    "hint_steps": [
      "Start with **calls per hour = 900**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **handling hours per call = 0.1**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **agents per busy agent = 1.25**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be agents. The final factor allows 80% occupancy; queue-service targets may require additional staffing. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from calls per hour, handling hours per call, agents per busy agent. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "482257b1-89a6-5fcf-85b4-3ad2d45bceb6",
    "hint_steps": [
      "Start with **paying accounts = 15,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **monthly euros per account = 40**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **months = 12**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000000 to quote in million euros per year. This is a run-rate measure, not cash collected or recognized historical revenue; churn is held constant. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from paying accounts, monthly euros per account, months. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "df18d3cd-ef53-5933-b4b1-dfcec3b91849",
    "hint_steps": [
      "Start with **pickers = 80**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **items per picker hour = 100**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **hours = 7**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **parcels per item = 0.4**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be parcels per shift. Multi-item orders mean items and parcels differ; packing may become the bottleneck. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from pickers, items per picker hour, hours, parcels per item. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "1670a465-66e3-5d03-a61b-1534872c835b",
    "hint_steps": [
      "Start with **machines = 20**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **cycles per hour = 60**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **hours = 16**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **uptime = 0.85**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **good fraction = 0.97**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be components per day. One component per cycle is assumed; maintenance and scrap are separate losses. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from machines, cycles per hour, hours, uptime, good fraction. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "372fb0a7-106c-59c2-8e98-5a3b00339c17",
    "hint_steps": [
      "Start with **consultants = 120**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **working days = 220**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **billable fraction = 0.7**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **euros per billable day = 1,000**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000000 to quote in million euros per year. Utilization is distinct from pricing; expenses, write-offs and payroll are excluded. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from consultants, working days, billable fraction, euros per billable day. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "d7803bb9-32c5-5e19-befc-ef5bd2c0b929",
    "hint_steps": [
      "Start with **visitors = 2,400**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **buying fraction = 0.65**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **euros basket = 7**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **gross margin fraction = 0.7**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be euros per day. Gross contribution excludes rent and labor; a percentage margin is applied to sales, not cost. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from visitors, buying fraction, euros basket, gross margin fraction. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "b676dea1-bcf4-54fe-a9bc-b9dadc09e1ec",
    "hint_steps": [
      "Start with **floor square meters = 30,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **hours per square meter = 0.004**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be cleaner-hours per night. The productivity assumption is 250 m² per hour; cleaning standard and washrooms change it. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from floor square meters, hours per square meter. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "e4ecd92f-ed88-51b0-9264-1e782abf7d2c",
    "hint_steps": [
      "Start with **park hectares = 1,500**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **trees per hectare = 80**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be trees. Open lawns and dense woodland differ; area-weighted tree density is the key assumption. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from park hectares, trees per hectare. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "8b576d01-c792-5ef1-a697-35a3e8a96c0a",
    "hint_steps": [
      "Start with **people = 4**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **showers per person day = 0.8**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **minutes per shower = 7**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **liters per minute = 8**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **days = 365**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000 to quote in cubic meters per year. Flow rate and frequency dominate; baths and other household water use are excluded. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from people, showers per person day, minutes per shower, liters per minute, days. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "a7d956e4-84b7-5603-ad7a-985fe4d544c5",
    "hint_steps": [
      "Start with **sessions per day = 20,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **plug hours per session = 1.5**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **plugs per usable hour = 0.08333**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be plugs. Assume 12 effectively usable hours per plug-day; peak demand and geographic coverage require extra capacity. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from sessions per day, plug hours per session, plugs per usable hour. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "2a454b54-650c-5f69-8745-4acd2f0a7d09",
    "hint_steps": [
      "Start with **trucks = 25**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **loads per truck day = 2**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **working days = 5**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **tonnes per load = 4**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be tonnes per week. Compaction, route density and contamination affect load mass; this is collected rather than successfully recycled material. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from trucks, loads per truck day, working days, tonnes per load. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "c3dc8b37-31c7-5ccd-a158-19c54815ea82",
    "hint_steps": [
      "Start with **beds = 800**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **occupancy = 0.9**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **patient meals per day = 3**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **staff and visitor multiplier = 1.25**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be meals per day. Special diets and outpatient services complicate production; staff meals are represented by an explicit multiplier. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from beds, occupancy, patient meals per day, staff and visitor multiplier. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "85e429b8-0f02-5c9e-a194-622441da08ea",
    "hint_steps": [
      "Start with **belt meters per second = 0.5**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **bags per meter = 0.8**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **seconds = 3,600**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be bags per hour. Baggage spacing and feed disruptions matter; nominal conveyor speed alone is insufficient. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from belt meters per second, bags per meter, seconds. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "80176908-5cdf-5369-a138-04837fee70e8",
    "hint_steps": [
      "Start with **subscriptions = 1,000,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **gigabytes per subscription month = 15**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000000 to quote in petabytes per month. This counts subscriptions rather than people and uses decimal petabytes; Wi-Fi traffic is excluded. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from subscriptions, gigabytes per subscription month. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "755e59eb-f70a-5a1c-9cd9-016f77a60cf4",
    "hint_steps": [
      "Start with **lights = 40,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **watts per light = 60**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **annual hours = 4,200**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000000000 to quote in gigawatt-hours per year. Dimming and seasonal operating hours matter; a daytime power rating is not annual energy. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from lights, watts per light, annual hours. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "5b308d81-43e2-5f75-88e0-6ee32b7df41e",
    "hint_steps": [
      "Start with **radius meters = 8**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **usable height meters = 20**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **tonnes per cubic meter = 0.75**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Repeated radius/speed factors must be squared. Use pi for a cylinder cross-section. The remaining unit should be tonnes. Bulk density depends on grain and moisture; headspace is included in usable height. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from radius meters, usable height meters, tonnes per cubic meter. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "59241b95-ca7f-5482-aff7-4530f9662537",
    "hint_steps": [
      "Start with **rated cubic meters per day = 100,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **days = 365**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **availability = 0.9**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000000 to quote in million cubic meters per year. Maintenance and demand reduce operation; brine volume and seawater intake are different quantities. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from rated cubic meters per day, days, availability. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "32e57c54-1b69-5ba9-9042-67ddc1b28616",
    "hint_steps": [
      "Start with **rooms = 20,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **days = 365**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **occupancy = 0.65**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **guests per occupied room = 1.7**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000000 to quote in million guest-nights per year. Guest-nights differ from room-nights and arrivals; short-term rentals are excluded. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from rooms, days, occupancy, guests per occupied room. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "619d53a1-fc57-5db4-9bef-1462cea946ea",
    "hint_steps": [
      "Start with **days = 10**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **tonnes fuel per day = 80**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be tonnes per passage. Speed and vessel size dominate fuel use; this is a hypothetical voyage rather than a measured fleet average. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from days, tonnes fuel per day. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "713b05db-aac6-5a76-9a54-019d4ab6ec98",
    "hint_steps": [
      "Start with **dogs = 80,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **kilograms per dog day = 0.25**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **days = 365**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000 to quote in tonnes per year. Dog size and wet-food share vary; cats and food wastage are excluded. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from dogs, kilograms per dog day, days. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "ff6e6db8-8589-5a5c-a4e2-5ef0f2254182",
    "hint_steps": [
      "Start with **passengers per hour = 3,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **lanes per passenger per hour = 0.006667**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **staff per lane = 5**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be staff. Assume 150 passengers per lane-hour; break coverage, supervisors and queue targets can add staff. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from passengers per hour, lanes per passenger per hour, staff per lane. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "2998fcf5-3b15-5d8d-bcc2-18fe1050d4ec",
    "hint_steps": [
      "Start with **residents = 500,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **restaurant meals per resident week = 2**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **weeks = 52**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **restaurants per annual meal = 2e-05**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be restaurants. The last factor assumes 50000 covers per restaurant-year; tourists and takeaways change the boundary. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from residents, restaurant meals per resident week, weeks, restaurants per annual meal. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "f735d629-8409-5c28-aad3-680939dabe7b",
    "hint_steps": [
      "Start with **pulp tonnes per year = 300,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **dry wood tonnes per pulp tonne = 2.2**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000 to quote in thousand dry tonnes per year. Pulping yield depends on process and wood species; moisture must not be counted as dry wood. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from pulp tonnes per year, dry wood tonnes per pulp tonne. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "2cf1fbdb-1aa6-5334-ba16-ee20bf4d4ace",
    "hint_steps": [
      "Start with **population = 10,000,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **passport ownership fraction = 0.6**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **annual renewal fraction = 0.1**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be renewals per year. The steady-state model assumes a ten-year cycle; new applicants and child passports are excluded. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from population, passport ownership fraction, annual renewal fraction. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "0eb7e307-4994-5993-99d5-58b38a62dc64",
    "hint_steps": [
      "Start with **mass kilograms = 200,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **speed meters per second = 20**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Repeated radius/speed factors must be squared. Include the one-half factor for kinetic energy. Divide the product by 1000000 to quote in megajoules. Rotating mass, gradients and regeneration change actual brake heat; first convert km/h into m/s. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from mass kilograms, speed meters per second. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "6e90e2b4-922a-5dcb-83b7-0aa44c85493d",
    "hint_steps": [
      "Start with **working hours = 1,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **average liters per hour = 12**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be liters per year. Load factor and task mix matter more than rated engine power alone. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from working hours, average liters per hour. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "549e6257-ec6c-593a-80cb-dc02706f8f0e",
    "hint_steps": [
      "Start with **part references = 800**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **average units per reference = 4**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **average euros cost per unit = 25**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000 to quote in thousand euros. Slow-moving inventory and supplier lead times drive stock; use cost rather than retail price. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from part references, average units per reference, average euros cost per unit. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "ec2a20d5-fd9a-5564-ab9d-379d8b49ffd7",
    "hint_steps": [
      "Start with **households = 300,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **parcels per household day = 0.12**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **cardboard kilograms per parcel = 0.25**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000 to quote in tonnes per day. Package sizes and reusable packaging vary; commercial deliveries are excluded. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from households, parcels per household day, cardboard kilograms per parcel. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "f974eb3d-2e3c-563c-b92b-d2fc9a24384d",
    "hint_steps": [
      "Start with **attendees = 20,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **visits per attendee = 3**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **toilet minutes per visit = 2**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **toilets per available minute = 0.002083**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. The remaining unit should be toilets. Assume 480 usable minutes per toilet-day; queues and accessibility require additional capacity beyond the average. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from attendees, visits per attendee, toilet minutes per visit, toilets per available minute. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "7b6c4840-7d5f-5965-a52e-4e39597a9014",
    "hint_steps": [
      "Start with **spaces = 2,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **square meters per space including aisles = 30**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 10000 to quote in hectares. Aisles and access roads make land per space much larger than painted stall area. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from spaces, square meters per space including aisles. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "7f4dcc75-ccb9-5884-806d-551b84586c8e",
    "hint_steps": [
      "Start with **homes = 2,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **heated square meters per home = 90**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **kilowatt-hours per square meter winter = 100**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000000 to quote in gigawatt-hours per winter. Insulation and climate dominate; useful heat differs from fuel input because boiler efficiency is excluded. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from homes, heated square meters per home, kilowatt-hours per square meter winter. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "55b295e7-3ed6-5537-bffb-a41ef593c5ee",
    "hint_steps": [
      "Start with **gigawatt-hours per year = 20**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **watt-hours per gigawatt-hour = 1,000,000,000**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **cells per watt-hour = 0.06667**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000000 to quote in million cells per year. The last factor assumes 15 Wh per cell; production yield and utilization are not guaranteed by nameplate capacity. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from gigawatt-hours per year, watt-hours per gigawatt-hour, cells per watt-hour. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "fc68df11-28d4-549d-a592-177b310ee517",
    "hint_steps": [
      "Start with **books = 100,000**. These are working inputs for this training model, not measured statistics. Preserve any quantities explicitly fixed by the question and all exact unit conversions. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **average spine thickness meters = 0.025**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Add this input: **capacity allowance = 1.2**. Keep the input unit and time period; do not calculate the final answer yet.",
      "Combine the inputs by multiplication, cancelling their units. Divide the product by 1000 to quote in kilometers. Leave room for circulation and reshelving; this measures shelf length, not aisle length or floor area. Build low/high cases by changing only uncertain assumptions, not fixed inputs or conversions. Choose your center, then respect the game's maximum spread: your uncertainty interval and the allowed bid–ask width are different things."
    ],
    "previous_hint": "Build a dimensional model from books, average spine thickness meters, capacity allowance. Check the time period and quotation unit before narrowing your market."
  },
  {
    "id": "08efde37-b540-44c4-a3d8-23dcb3ef434e",
    "title": "Eiffel Tower",
    "hint_steps": [
      "Choose the boundary first: the question includes the antenna tip, not only the highest visitor platform. Think of a structure taller than an ordinary high-rise.",
      "For a rough scale model, imagine 80–110 equivalent floors at 3–4 meters each. These are comparison assumptions, not an actual floor count of the tower.",
      "Multiply your low/high comparison cases in meters, then allow for the unusual tower shape and antenna. Choose your center and fit the quote to the allowed spread; do not confuse the whole uncertainty range with the bid–ask width."
    ]
  },
  {
    "id": "202e1ddd-0119-4f3f-8a29-9c96687378aa",
    "title": "Golden Gate Bridge",
    "hint_steps": [
      "The target is the entire bridge length, including approach spans. The main suspended span alone is insufficient.",
      "Try a working range of 1–1.5 kilometers for the main span and 0.5–1 kilometer of additional bridge on each side. These are rough estimation inputs, not surveyed dimensions.",
      "Add main span plus both approaches, using consistent low/high cases. Convert kilometers to meters by multiplying by 1,000 before entering your market."
    ]
  },
  {
    "id": "97a185e7-8831-47e9-b640-d8cbeda49d5c",
    "title": "Great Pyramid of Giza",
    "hint_steps": [
      "Estimate the original height, including the missing summit. Model a vertical cross-section as an isosceles triangle.",
      "Use a roughly 230-meter base as a working scale and try a face-slope angle of 50–55 degrees to the horizontal. These rounded geometry inputs are estimation aids.",
      "Height = half the base × tan(slope angle). Evaluate low/high angle cases in degree mode. Keep height distinct from the sloping face length and the base perimeter."
    ]
  },
  {
    "id": "255e9b17-7d48-4ac6-bffc-9de9ef585afa",
    "title": "Lake Baikal",
    "hint_steps": [
      "This asks for maximum depth below the water surface, not average depth or lake-surface altitude. A deep rift lake can exceed ordinary mountain-lake depths.",
      "For an order-of-magnitude bracket, compare a kilometer-scale vertical drop with a shallow lake measured in tens of meters. Explore roughly 1–2 kilometers as a working interval, not a claimed survey result.",
      "Convert your candidate depths into meters. The deepest point should exceed the average; avoid inferring maximum depth by dividing lake volume by area, which only gives a mean."
    ]
  },
  {
    "id": "31e5b8be-30a2-4c3c-b1a8-3fc65978c54e",
    "title": "Trans-Siberian Railway",
    "hint_steps": [
      "Think of the Moscow–Vladivostok rail route. The route crosses much of Eurasia; straight-line distance is shorter than rail distance.",
      "As a mental model, start with a 6,000–7,000-kilometer straight-line scale and try a route multiplier around 1.3–1.5. These are rough inputs, not a route survey.",
      "Multiply distance by the route multiplier to build low/high rail-distance cases. Quote in kilometers and explain why terrain and intermediate cities make the railway longer than the direct path."
    ]
  },
  {
    "id": "8659e11a-01b8-4674-ab88-44451db78b10",
    "title": "Mount Everest",
    "hint_steps": [
      "The question means summit elevation above sea level, not the climb from base camp. Think of the tallest Himalayan peaks on a kilometer scale.",
      "Use an 8–9-kilometer summit-elevation bracket as an initial comparison range. It is an order-of-magnitude aid, not the precise elevation of Everest.",
      "Convert kilometers to meters and narrow your market around your own central estimate. Snow-covered summit height, bare-rock height and vertical datum can affect precise published numbers."
    ]
  },
  {
    "id": "7cc038b3-3cfd-4b9b-ac3f-72af74d91b87",
    "title": "Amazon River",
    "hint_steps": [
      "Separate river-path length from the direct source-to-mouth distance. Headwater choice and mapping conventions make published river lengths differ.",
      "For a rough model, use a 4,000–5,000-kilometer continental crossing and a sinuosity multiplier of about 1.3–1.6. These are explicit modeling assumptions.",
      "Multiply the direct-distance cases by the path multiplier. Quote in kilometers. Treat the result as approximate; this legacy question does not identify a unique source or headwater definition."
    ]
  },
  {
    "id": "5c006f43-e5cd-433c-a332-393ebb8f7f93",
    "title": "Fort Knox Gold",
    "hint_steps": [
      "You need stored mass, not the monetary value of the reserves or the mass of all gold held by the United States. The legacy question does not specify an inventory date.",
      "For a scale model, imagine 350,000–400,000 large bars, each around 11–13 kilograms. These are hypothetical inventory inputs, not a verified current bar count.",
      "Multiply bars by kilograms per bar, then divide by 1,000 to obtain metric tonnes. An estimate from bar count and mass is independent of the gold price; a dated Treasury inventory would be needed for a verified current answer."
    ]
  },
  {
    "id": "75483bcb-e4ef-4159-bd21-4a19e76269b6",
    "title": "Louvre Visitors",
    "hint_steps": [
      "The target is annual admissions in 2019, not unique individuals or today's attendance. Build a model from open days and average daily admissions.",
      "Try around 300–320 open days and 25,000–35,000 admissions per open day as working assumptions. These are not claimed daily attendance records.",
      "Multiply days by admissions per day, then divide by 1,000,000 because the quote is in millions. Weekends and tourism peaks vary, so use an annual-average daily rate rather than a single peak day."
    ]
  },
  {
    "id": "b391e624-1376-497f-aee2-b4675d9794da",
    "title": "Las Vegas High Roller",
    "hint_steps": [
      "Distinguish total height from wheel diameter. Total height includes the clearance between the ground and the bottom of the wheel.",
      "As a rough design model, try a 140–160-meter wheel diameter plus around 10–20 meters of clearance. These are illustrative inputs, not the operator's engineering dimensions.",
      "Add diameter and clearance to form low/high height estimates. Do not add a radius to clearance: that would locate the wheel center rather than its highest point."
    ]
  },
  {
    "id": "c52c29c5-95e0-4382-96b4-6ef7b5ff0b41",
    "title": "Ostrich Speed",
    "hint_steps": [
      "Distinguish peak running speed from a sustainable pace. Model speed as distance covered per stride multiplied by stride frequency.",
      "Try a full running stride of 4–5 meters and about 3.5–4 full strides per second as rough modeling assumptions. Keep full strides distinct from individual foot contacts.",
      "Multiply meters per stride by strides per second to obtain m/s. Multiply by 3.6 to convert into km/h. The bounds are a scale check, not a measured biomechanical dataset."
    ]
  },
  {
    "id": "4257b03d-ec8f-48fd-9b8a-4c0b8439c4ce",
    "title": "Coffee Production",
    "hint_steps": [
      "Estimate annual Brazilian production from harvested area and yield. The legacy question lacks a crop year, so do not treat its settlement value as a current production statistic.",
      "For a training model, try around 2 million harvested hectares and a yield of 25–35 sixty-kilogram bags per hectare. These are deliberately rounded assumptions, not a crop survey.",
      "Multiply hectares by bags per hectare, then divide by 1,000,000 to quote in millions of 60 kg bags. If starting with tonnes, first convert tonnes into kilograms and divide by 60; crop years and yields fluctuate."
    ]
  }
]$hints$::jsonb)
 AS x(id uuid,hint_steps text[],previous_hint text)
)
UPDATE public.market_making_scenarios AS s
SET hint_steps=p.hint_steps, hint=COALESCE(NULLIF(trim(s.hint),''),p.hint_steps[1])
FROM patches p WHERE s.id=p.id AND (s.hint_steps IS NULL OR cardinality(s.hint_steps)=0)
 AND (s.hint IS NULL OR trim(s.hint)='' OR s.hint=p.previous_hint OR s.hint=p.hint_steps[1]);
COMMIT;
