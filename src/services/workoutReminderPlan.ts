export type WorkoutReminderSettings = { enabled: boolean; workoutTime: string; unfinishedTime: string };
export const defaultWorkoutReminderSettings: WorkoutReminderSettings = {
  enabled: false, workoutTime: '08:00', unfinishedTime: '20:00',
};

export type WorkoutReminderContext = {
  userId: string;
  workouts: readonly { name: string; days: readonly number[]; enabled?: boolean }[];
  incompleteToday: boolean;
};

export const validWorkoutReminderTime = (time: string) => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time);
export type WorkoutReminder = { key: string; title: string; body: string } & (
  { weekday: number; hour: number; minute: number } | { date: Date }
);
export const workoutReminderPrefix = 'tca-workout-reminders:';

export function workoutReminderPlan(
  context: WorkoutReminderContext, settings: WorkoutReminderSettings, now = new Date(),
): WorkoutReminder[] {
  if (!settings.enabled || !validWorkoutReminderTime(settings.workoutTime) ||
    !validWorkoutReminderTime(settings.unfinishedTime) || settings.workoutTime >= settings.unfinishedTime) return [];
  const [hour, minute] = settings.workoutTime.split(':').map(Number);
  const [lateHour, lateMinute] = settings.unfinishedTime.split(':').map(Number);
  const owner = workoutReminderPrefix + encodeURIComponent(context.userId);
  const byDay = Array.from({ length: 7 }, (_, day) =>
    context.workouts.filter(workout => workout.enabled !== false && workout.days.includes(day)));
  const plan: WorkoutReminder[] = [];
  for (const [day, workouts] of byDay.entries()) {
    if (!workouts.length) continue;
    const body = workouts.map(w => w.name).join(', ');
    plan.push({
      key: owner + ':weekly:' + day + ':' + settings.workoutTime,
      title: 'Workout scheduled today', body, weekday: day + 1, hour, minute,
    });
  }
  // 21 calendar days is below the iOS app-wide pending limit even with seven weekly reminders.
  // Reserve future one-shots now; the app cancels today's when its scheduled workouts are all complete.
  for (let offset = 0; offset < 21; offset += 1) {
    if (!offset && !context.incompleteToday) continue;
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, lateHour, lateMinute);
    if (date <= now || !byDay[date.getDay()].length) continue;
    plan.push({
      key: owner + ':unfinished:' + date.getTime(), date,
      title: 'Finish today’s workout', body: 'You still have exercises left in TradingCourseArena.',
    });
  }
  return plan;
}

export function workoutReminderChanges<T extends {identifier: string; content: { body?: string | null; title?: string | null }}>(
  pending: readonly T[], desired: readonly WorkoutReminder[],
) {
  const wanted = new Map(desired.map(item => [item.key, item]));
  const remove: string[] = [];
  for (const item of pending) {
    if (!item.identifier.startsWith(workoutReminderPrefix)) continue;
    const target = wanted.get(item.identifier);
    if (target && target.body === item.content.body && target.title === item.content.title) wanted.delete(item.identifier);
    else remove.push(item.identifier);
  }
  return { remove, add: [...wanted.values()] };
}
