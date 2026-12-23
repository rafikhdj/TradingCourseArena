# Daily Workouts

Open **Training → Daily Workouts**. Add exercises in order, configure questions/games/sessions and (for Mental Math and Zetamac) seconds per session, then select weekdays. A workout is offered on its scheduled local days. For an in-progress workout, edits apply to later days; an unstarted workout reflects edits immediately.

Each added exercise now exposes its own saved settings:

- **Mental Math:** Easy, Hard or Course. Easy offers operation selection and multiplication size (1×1, 1×2, 2×2); Hard uses the existing advanced mixed generator; Course offers the existing six methods. At least one operation/method remains selected.
- **Zetamac:** operations and Classic/1×1/1×2/2×2 multiplication/division operand presets. Classic preserves the original 2–12 × 2–100 operands. Addition/subtraction retain their original 2–100 operands.
- **Probability, Brainteasers, Derivatives:** All, Easy, Medium or Hard. The chosen difficulty is used when fetching questions; an empty level reports an error instead of silently selecting a different level.
- **Market Making:** maximum spread, Fact/Guesstimate/All, and preference for unplayed scenarios. The scenario picker opens with these settings already selected.

Settings survive closing/reopening the app, editing and reordering exercise blocks. A short summary is displayed in workout lists, sessions and history. Existing workouts without settings keep their previous behavior (Mental Math Easy with implicit 2×2 multiplication, Classic Zetamac, and unfiltered question difficulties). Started-day snapshots keep their original settings; the editor explains that changes take effect on the next scheduled day. No database migration is needed for exercise options.

Question blocks expose **Number of questions**, with quick choices of 1, 5, 10 and 20, and a custom input from 1 to 100. Probability and Brainteasers are configured independently when creating or editing a routine. The saved number determines the quiz size; resuming a partial block requests only its remaining questions. This is the existing target field with clearer controls, so previous workouts keep their saved counts.

Question blocks credit the number of submitted answers once the quiz reaches its result screen. A timed session counts after the timer expires and at least one answer was submitted. Market Making counts after completing the game, including the final position and P&L questions. Abandoned exercises do not count. History and progress live on this device per signed-in account; they are not synced to Supabase. History counts scheduled workouts (including missed days); the weekly rate runs Monday through today. Configured workouts from the old version migrate, but unverified manual checks do not.

## Training days and encouragement

The Training home card now shows workout progress, training days and the current streak. The main Daily Workouts page shows today's progress, current and best streaks, total training days, completed workouts and a 14-day calendar. These counters use the workout history on this device, including existing completions.

At least one fully finished workout validates a training day. Multiple finished workouts on that day count separately as workouts, but only once as a training day. Partial exercise blocks do not validate a day. Scheduled rest days preserve the streak without adding days; a past scheduled day with no completed workout breaks it. Today's unfinished plan has until local midnight before it breaks the streak. Results completed after midnight stay attached to the day the exercise was launched. The weekly day count starts on Monday.

A motivational phrase appears after the final exercise's progress has been saved successfully, and remains visible when reopening that completed workout. Completing an intermediate exercise does not show the whole-workout congratulations. New completions rotate through original encouragements and persist the choice alongside the credited attempt; retrying the save cannot advance the phrase or double-count progress. Existing completed workouts receive a stable phrase without a migration.

The former Daily Training entry is now **Quick mixed session**: an optional one-off quiz across topics. Its sessions and results remain available, with a direct link to Daily Workouts for scheduled routines. Its separate quiz statistics do not populate workout streaks.

## App configuration

Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` to the project URL and a **publishable** (or legacy anon) key. Never use a Supabase secret or service-role key in the app, Expo public env, or a commit. An `sb_secret_`-prefixed value bundled in older history has been removed from the current config; if valid, it must be revoked by the project owner. Use an EAS environment for the public settings when building mobile.

## iOS reminders

In **Daily Workouts → Notifications**, choose the scheduled and follow-up times, turn on reminders and save; accept iOS permissions. The app combines the scheduled workouts into one local reminder per weekday. Early reminders are weekly; follow-up reminders are planned for the next 21 days and are canceled for today once all today's workouts are finished. Opening the app refreshes the 21-day window. Changing times, disabling reminders, or signing out reconciles only this feature's notifications. An already-delivered notification cannot be recalled.

To verify native delivery on iOS, use a current dev build or a compatible Expo Go, schedule both times a few minutes ahead on today's enabled workout, background the app and confirm the early banner. Complete the workout before the second time and confirm there is no follow-up. Repeat without completing and confirm the follow-up, then change the reminder time and test again for duplicates. Web previews the settings but cannot deliver these iOS notifications.

## Tests

`npm ci`, `npm run typecheck`, `npm test`. See `tests/e2e/run-web.sh` for the Expo Web scenario with Chromium and isolated local Supabase fixtures. The web tests do not write to the real Supabase project.
