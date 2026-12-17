# Daily Workouts

Open **Training → Daily Workouts**. Add exercises in order, configure questions/games/sessions and (for Mental Math and Zetamac) seconds per session, then select weekdays. A workout is offered on its scheduled local days. For an in-progress workout, edits apply to later days; an unstarted workout reflects edits immediately.

Question blocks credit the number of submitted answers once the quiz reaches its result screen. A timed session counts after the timer expires and at least one answer was submitted. Market Making counts after completing the game, including the final position and P&L questions. Abandoned exercises do not count. History and progress live on this device per signed-in account; they are not synced to Supabase. History counts scheduled workouts (including missed days); the weekly rate runs Monday through today. Configured workouts from the old version migrate, but unverified manual checks do not.

## App configuration

Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` to the project URL and a **publishable** (or legacy anon) key. Never use a Supabase secret or service-role key in the app, Expo public env, or a commit. An `sb_secret_`-prefixed value bundled in older history has been removed from the current config; if valid, it must be revoked by the project owner. Use an EAS environment for the public settings when building mobile.

## iOS reminders

In **Daily Workouts → Notifications**, choose the scheduled and follow-up times, turn on reminders and save; accept iOS permissions. The app combines the scheduled workouts into one local reminder per weekday. Early reminders are weekly; follow-up reminders are planned for the next 21 days and are canceled for today once all today's workouts are finished. Opening the app refreshes the 21-day window. Changing times, disabling reminders, or signing out reconciles only this feature's notifications. An already-delivered notification cannot be recalled.

To verify native delivery on iOS, use a current dev build or a compatible Expo Go, schedule both times a few minutes ahead on today's enabled workout, background the app and confirm the early banner. Complete the workout before the second time and confirm there is no follow-up. Repeat without completing and confirm the follow-up, then change the reminder time and test again for duplicates. Web previews the settings but cannot deliver these iOS notifications.

## Tests

`npm ci`, `npm run typecheck`, `npm test`. See `tests/e2e/run-web.sh` for the Expo Web scenario with Chromium and isolated local Supabase fixtures. The web tests do not write to the real Supabase project.
