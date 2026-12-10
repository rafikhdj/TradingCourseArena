import React, { useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  readWorkoutReminderSettings, saveWorkoutReminderSettings, workoutNotificationsSupported,
  type WorkoutReminderContext,
} from '../../services/workoutNotifications';
import { defaultWorkoutReminderSettings, validWorkoutReminderTime } from '../../services/workoutReminderPlan';
import { colors } from '../../theme/colors';

export function WorkoutNotificationSettings({ context, onBack }: { context: WorkoutReminderContext; onBack: () => void }) {
  const [settings, setSettings] = useState(defaultWorkoutReminderSettings);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    let active = true;
    setReady(false);
    setBlocked(false);
    setMessage('');
    readWorkoutReminderSettings(context.userId).then(value => {
      if (active) { setSettings(value); setReady(true); }
    }).catch(() => { if (active) setMessage('Could not load reminder settings. Please reopen this screen.'); });
    return () => { active = false; };
  }, [context.userId]);

  return <SafeAreaView style={styles.root}>
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <TouchableOpacity style={styles.button} onPress={onBack} accessibilityRole="button">
        <Text style={styles.accent}>← Workouts</Text>
      </TouchableOpacity>
      <Text style={styles.title}>Notification settings</Text>
      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.label}>Enable notifications</Text>
          <Switch accessibilityLabel="Enable notifications" disabled={!ready || saving} value={settings.enabled}
            onValueChange={enabled => setSettings(value => ({ ...value, enabled }))} />
        </View>
        <Text style={styles.note}>Get a reminder on scheduled workout days.</Text>
        <Text style={styles.label}>Workout reminder</Text>
        <TextInput accessibilityLabel="Workout reminder time" style={styles.input} placeholder="08:00" placeholderTextColor={colors.textSecondary}
          value={settings.workoutTime} onChangeText={workoutTime => setSettings(value => ({ ...value, workoutTime }))}
          editable={ready && !saving} maxLength={5} autoCorrect={false} />
        <Text style={styles.label}>Unfinished workout reminder</Text>
        <TextInput accessibilityLabel="Unfinished workout reminder time" style={styles.input} placeholder="20:00" placeholderTextColor={colors.textSecondary}
          value={settings.unfinishedTime} onChangeText={unfinishedTime => setSettings(value => ({ ...value, unfinishedTime }))}
          editable={ready && !saving} maxLength={5} autoCorrect={false} />
        <Text style={styles.note}>Use 24-hour local time (HH:MM). The second reminder is canceled when you finish the day’s workouts. Open the app at least once every three weeks to renew these checks.</Text>
        {!workoutNotificationsSupported && <Text style={styles.note}>Preview only. Local reminders are delivered on iOS, not in this preview.</Text>}
        {message !== '' && <Text accessibilityLiveRegion="polite" style={styles.note}>{message}</Text>}
        {blocked && <TouchableOpacity accessibilityRole="button" style={styles.button} onPress={() => {
          void Linking.openSettings().catch(() => setMessage('Open the iOS Settings app to change notification permission.'));
        }}><Text style={styles.accent}>Open iOS settings</Text></TouchableOpacity>}
        <TouchableOpacity accessibilityRole="button" style={styles.button} disabled={!ready || saving} onPress={async () => {
          if (!validWorkoutReminderTime(settings.workoutTime) || !validWorkoutReminderTime(settings.unfinishedTime) ||
            settings.unfinishedTime <= settings.workoutTime) {
            setMessage('Use HH:MM and choose a later time for the unfinished workout reminder.');
            return;
          }
          setSaving(true); setMessage(''); setBlocked(false);
          try {
            const result = await saveWorkoutReminderSettings(context, settings);
            if (result === 'permission-required') {
              setBlocked(true); setMessage('Allow notifications in iOS Settings, then save again.');
            } else setMessage(result === 'unsupported' ? 'Saved for this preview. No notifications were scheduled.' : 'Reminder settings saved.');
          } catch { setMessage('Could not apply reminder settings. Please try again.'); }
          finally { setSaving(false); }
        }}>
          <Text style={styles.accent}>{saving ? 'Saving…' : 'Save reminder settings'}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, gap: 16 },
  title: { color: colors.text, fontSize: 24, fontWeight: 'bold' },
  card: { backgroundColor: colors.surfaceLight, borderRadius: 16, padding: 16, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  label: { color: colors.text, fontSize: 15, fontWeight: '600' },
  note: { color: colors.textSecondary, fontSize: 14, lineHeight: 20 },
  input: { color: colors.text, borderWidth: 1, borderColor: colors.borderLight, borderRadius: 8, padding: 12 },
  button: { minHeight: 44, padding: 12, borderWidth: 1, borderColor: colors.borderLight, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  accent: { color: colors.primary, fontWeight: 'bold' },
});
