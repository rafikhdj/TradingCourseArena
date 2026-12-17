import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import {
  defaultWorkoutReminderSettings, validWorkoutReminderTime, workoutReminderChanges, workoutReminderPlan,
} from './workoutReminderPlan';
import type { WorkoutReminderContext, WorkoutReminderSettings } from './workoutReminderPlan';
export type { WorkoutReminderContext, WorkoutReminderSettings } from './workoutReminderPlan';

export const workoutNotificationsSupported = Platform.OS === 'ios';
const storageKey = (userId: string) => 'workout-reminder-settings-v1:' + userId;
export async function readWorkoutReminderSettings(userId: string): Promise<WorkoutReminderSettings> {
  const raw = await AsyncStorage.getItem(storageKey(userId));
  if (!raw) return { ...defaultWorkoutReminderSettings };
  const value = JSON.parse(raw);
  if (!value || typeof value.enabled !== 'boolean' || !validWorkoutReminderTime(value.workoutTime) ||
    !validWorkoutReminderTime(value.unfinishedTime) || value.workoutTime >= value.unfinishedTime) {
    return { ...defaultWorkoutReminderSettings };
  }
  return value;
}

let handlerConfigured = false;
async function getNotifications() {
  const api = await import('expo-notifications');
  if (!handlerConfigured) {
    api.setNotificationHandler({
      handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
    });
    handlerConfigured = true;
  }
  return api;
}

type Permissions = Awaited<ReturnType<typeof import('expo-notifications').getPermissionsAsync>>;
function authorized(permission: Permissions, api: typeof import('expo-notifications')) {
  return permission.ios?.status === api.IosAuthorizationStatus.AUTHORIZED ||
    permission.ios?.status === api.IosAuthorizationStatus.PROVISIONAL ||
    permission.ios?.status === api.IosAuthorizationStatus.EPHEMERAL ||
    (!permission.ios && permission.granted);
}

let queue: Promise<unknown> = Promise.resolve();
let latestContext: WorkoutReminderContext | null = null;
const serialize = <T>(job: () => Promise<T>): Promise<T> => {
  const result = queue.then(job, job);
  queue = result.catch(() => undefined);
  return result;
};

async function reconcile(context: WorkoutReminderContext | null, settings: WorkoutReminderSettings) {
  if (!workoutNotificationsSupported) return 'unsupported' as const;
  const api = await getNotifications();
  const allowed = settings.enabled && authorized(await api.getPermissionsAsync(), api);
  const plan = allowed && context ? workoutReminderPlan(context, settings) : [];
  const pending = await api.getAllScheduledNotificationsAsync();
  const { remove, add } = workoutReminderChanges(pending, plan);
  for (const identifier of remove) await api.cancelScheduledNotificationAsync(identifier);
  for (const item of add) {
    await api.scheduleNotificationAsync({
      identifier: item.key,
      content: { title: item.title, body: item.body, data: { screen: 'Workouts' }, sound: 'default' },
      trigger: 'date' in item ? { type: api.SchedulableTriggerInputTypes.DATE, date: item.date } :
        { type: api.SchedulableTriggerInputTypes.WEEKLY, weekday: item.weekday, hour: item.hour, minute: item.minute },
    });
  }
  return settings.enabled && !allowed ? 'permission-required' as const : 'ok' as const;
}

export function syncWorkoutNotifications(context: WorkoutReminderContext) {
  latestContext = context;
  return serialize(async () => {
    if (latestContext !== context || !workoutNotificationsSupported) return;
    await reconcile(context, await readWorkoutReminderSettings(context.userId));
  });
}

export function clearWorkoutNotifications() {
  latestContext = null;
  return serialize(async () => {
    if (latestContext === null) await reconcile(null, defaultWorkoutReminderSettings);
  });
}

export function saveWorkoutReminderSettings(context: WorkoutReminderContext, settings: WorkoutReminderSettings) {
  return serialize(async () => {
    if (!validWorkoutReminderTime(settings.workoutTime) || !validWorkoutReminderTime(settings.unfinishedTime) ||
      settings.workoutTime >= settings.unfinishedTime) throw new RangeError('Choose valid times, with the second reminder later.');
    if (settings.enabled && workoutNotificationsSupported) {
      const api = await getNotifications();
      let permission = await api.getPermissionsAsync();
      if (!authorized(permission, api) && permission.canAskAgain) {
        permission = await api.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } });
      }
      if (!authorized(permission, api)) return 'permission-required' as const;
    }
    await AsyncStorage.setItem(storageKey(context.userId), JSON.stringify(settings));
    if (latestContext && latestContext.userId !== context.userId) return 'ok' as const;
    return reconcile(latestContext ?? context, settings);
  });
}
