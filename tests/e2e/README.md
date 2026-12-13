# Daily Workouts browser test

After `npm ci`, make Playwright available to Node (for example
`npm install --no-save --package-lock=false playwright`) and install Chromium
(`npx playwright install chromium`, or point `CHROMIUM_PATH` at a local binary).

```sh
ARENA_SCREENSHOTS=/tmp/arena-screenshots bash tests/e2e/run-web.sh
```

The runner launches the actual Expo app on loopback. The browser uses a mobile
viewport and intercepts the Supabase backend with isolated auth and exercise
fixtures; other external requests are blocked. No user account or production
database is used. Workouts and preferences are persisted in the app's own
AsyncStorage implementation. The browser clock stays in Europe/Paris and is
advanced one day to test rollover. Local iOS notification delivery cannot be
exercised in Chromium; the preview tests only settings and their persistence.

The seven numbered PNGs are screenshots of the running Expo web application,
not iOS simulator screenshots. A failed run also writes `failure.png`.
