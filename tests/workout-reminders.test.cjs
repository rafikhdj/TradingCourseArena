// Run from the repository root with: node --test tests/workout-reminders.test.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { test } = require('node:test');
const ts = require('typescript');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '../src/services/workoutReminderPlan.ts'), 'utf8');
const output = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } });
const api = {};
new Function('exports', output.outputText)(api);
const prefs = { enabled: true, workoutTime: '08:00', unfinishedTime: '20:00' };
const now = new Date(2026, 11, 6, 12); // Sunday, local time
const context = { userId: 'example', workouts: [
  {name: 'Morning', days: [0, 0, 1]},
  {name: 'Practice', days: [0]},
  {name: 'Disabled', days: [2], enabled: false},
], incompleteToday: true };
const plan = (ctx = context, settings = prefs, date = now) => api.workoutReminderPlan(ctx, settings, date);
const pending = (desired) => desired.map(({ key, title, body }) => ({ identifier: key, content: { title, body } }));

test('one weekly notice per active weekday, with the combined workout names', () => {
  const weekly = plan().filter(x => 'weekday' in x);
  assert.deepEqual(weekly.map(x => [x.weekday, x.hour,x.body]), [[1,8,'Morning, Practice'],[2,8,'Morning']]);
});
test('completion removes todays reminder but keeps future reminders', () => {
  const original = pending(plan());
  const finished = plan({ ...context, incompleteToday: false });
  const result = api.workoutReminderChanges(original, finished);
  assert.equal(result.remove.length, 1);
  assert.equal(result.remove[0], plan().find(x => x.date?.getDate() === 6).key);
  assert.deepEqual(result.add, []);
});
test('time edits replace affected notices, and a second sync adds no duplicates', () => {
  const after = plan(context, { ...prefs, workoutTime: '09:00' });
  assert.equal(api.workoutReminderChanges(pending(plan()), after).remove.length, 2);
  assert.deepEqual(api.workoutReminderChanges(pending(after), after), { remove: [], add: [] });
});
test('disabled reminders or signout remove only workout notifications', () => {
  const pendingItems = [...pending(plan()), { identifier: 'unrelated', content: {} }];
  const result = api.workoutReminderChanges(pendingItems, plan(context, { ...prefs, enabled: false }));
  assert.equal(result.remove.length, pendingItems.length - 1);
  assert.ok(!result.remove.includes('unrelated'));
  const other = plan({ ...context, userId: 'different' });
  assert.equal(api.workoutReminderChanges(pendingItems, other).add.length, other.length);
});
test('never schedules an evening reminder after its local time or beyond the 21-day horizon', () => {
  const later = new Date(2026, 11, 6, 21);
  const days = plan(context, prefs, later).filter(x => x.date);
  assert.ok(days.length > 0);
  assert.ok(days.every(x => x.date > later && x.date.getDate() <= 26));
});
