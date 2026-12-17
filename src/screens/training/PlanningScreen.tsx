import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { TrainingStackParamList } from '../../navigation/types';
import { Typography } from '../../components/Typography';
import { Card } from '../../components/Card';
import { colors } from '../../theme/colors';
import { usePlanningProgress, usePlanningHistory, PlanningTask } from '../../hooks/usePlanningProgress';
import { useTaskTemplates } from '../../hooks/useTaskTemplates';

type NavigationProp = NativeStackNavigationProp<TrainingStackParamList, 'Planning'>;

const formatDate = (): string =>
  new Date().toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long',
  });

const generateId = () => `task_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

// ─── Task row component ───────────────────────────────────────────────────────
const TaskRow: React.FC<{
  task: PlanningTask;
  onToggle: () => void;
  onTimeChange: (minutes: number | null) => void;
  onDelete: () => void;
}> = ({ task, onToggle, onTimeChange, onDelete }) => {
  const [timeInput, setTimeInput] = useState(
    task.time_minutes != null ? String(task.time_minutes) : ''
  );

  const handleTimeBlur = () => {
    const val = parseInt(timeInput, 10);
    onTimeChange(isNaN(val) || val <= 0 ? null : val);
  };

  return (
    <View style={[styles.taskRow, task.done && styles.taskRowDone]}>
      <View style={[styles.taskColorStrip, { backgroundColor: task.color }]} />
      {/* Checkbox */}
      <TouchableOpacity
        style={[styles.taskCheckbox, task.done && styles.taskCheckboxDone]}
        onPress={onToggle}
        activeOpacity={0.75}
      >
        {task.done && (
          <Typography variant="captionBold" color={colors.background}>✓</Typography>
        )}
      </TouchableOpacity>
      {/* Name */}
      <Typography
        variant="body"
        color={task.done ? colors.textTertiary : colors.text}
        style={[styles.taskName, task.done && styles.taskNameDone]}
        numberOfLines={2}
      >
        {task.name}
      </Typography>
      {/* Time input */}
      <View style={styles.timeInputWrapper}>
        <TextInput
          style={styles.timeInput}
          placeholder="min"
          placeholderTextColor={colors.textTertiary}
          value={timeInput}
          onChangeText={setTimeInput}
          onBlur={handleTimeBlur}
          keyboardType="number-pad"
          maxLength={4}
        />
        <Typography variant="caption" color={colors.textTertiary}>min</Typography>
      </View>
      {/* Delete */}
      <TouchableOpacity
        onPress={onDelete}
        style={styles.deleteBtn}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Typography variant="caption" color={colors.textTertiary}>✕</Typography>
      </TouchableOpacity>
    </View>
  );
};

interface PendingTemplate { id: string; name: string; color: string; }

// ─── Add-task modal (2 steps) ─────────────────────────────────────────────────
const AddTaskModal: React.FC<{
  visible: boolean;
  templates: ReturnType<typeof useTaskTemplates>['templates'];
  alreadyAdded: Set<string | null>;
  isSaving: boolean;
  onConfirm: (templateId: string, name: string, color: string, minutes: number | null) => void;
  onClose: () => void;
  onManage: () => void;
}> = ({ visible, templates, alreadyAdded, isSaving, onConfirm, onClose, onManage }) => {
  const [pending, setPending] = useState<PendingTemplate | null>(null);
  const [minutesInput, setMinutesInput] = useState('');
  const minutesRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const handleSelectTemplate = (t: PendingTemplate) => {
    setPending(t);
    setMinutesInput('');
    setTimeout(() => minutesRef.current?.focus(), 150);
  };

  const handleConfirm = () => {
    if (!pending) return;
    const val = parseInt(minutesInput, 10);
    onConfirm(pending.id, pending.name, pending.color, isNaN(val) || val <= 0 ? null : val);
  };

  const handleClose = () => {
    setPending(null);
    setMinutesInput('');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={handleClose}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHandle} />

          {/* ── Step 2: time input ── */}
          {pending ? (
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
              <View style={styles.stepHeader}>
                <TouchableOpacity onPress={() => setPending(null)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <Typography variant="body" color={colors.primary}>← Retour</Typography>
                </TouchableOpacity>
              </View>

              <View style={styles.pendingTaskPreview}>
                <View style={[styles.templateDot, { backgroundColor: pending.color, width: 20, height: 20, borderRadius: 10 }]} />
                <Typography variant="bodyBold" color={colors.text}>{pending.name}</Typography>
              </View>

              <Typography variant="body" color={colors.textSecondary} style={{ marginTop: 16, marginBottom: 8 }}>
                Temps prévu (minutes) :
              </Typography>

              <TextInput
                ref={minutesRef}
                style={styles.minutesInput}
                placeholder="ex: 45"
                placeholderTextColor={colors.textTertiary}
                value={minutesInput}
                onChangeText={setMinutesInput}
                keyboardType="number-pad"
                returnKeyType="done"
                onSubmitEditing={handleConfirm}
              />

              <TouchableOpacity
                style={[styles.confirmBtn, isSaving && { opacity: 0.6 }]}
                onPress={handleConfirm}
                disabled={isSaving}
                activeOpacity={0.8}
              >
                {isSaving ? (
                  <ActivityIndicator color={colors.background} size="small" />
                ) : (
                  <Typography variant="bodyBold" color={colors.background}>✓ Ajouter à la liste</Typography>
                )}
              </TouchableOpacity>
            </KeyboardAvoidingView>
          ) : (
          /* ── Step 1: template list ── */
          <>
            <Typography variant="h3" color={colors.text} style={styles.modalTitle}>
              Choisir une tâche
            </Typography>

            {templates.length === 0 ? (
              <View style={styles.modalEmpty}>
                <Typography variant="body" color={colors.textSecondary} style={{ textAlign: 'center' }}>
                  Aucune tâche dans la bibliothèque.
                </Typography>
                <TouchableOpacity style={styles.manageBtn} onPress={() => { handleClose(); onManage(); }}>
                  <Typography variant="bodyBold" color={colors.primary}>→ Créer des tâches</Typography>
                </TouchableOpacity>
              </View>
            ) : (
              <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 340 }}>
                {templates.map((t) => {
                  const added = alreadyAdded.has(t.id);
                  return (
                    <TouchableOpacity
                      key={t.id}
                      style={[styles.templateItem, added && styles.templateItemAdded]}
                      onPress={() => !added && handleSelectTemplate({ id: t.id, name: t.name, color: t.color })}
                      activeOpacity={added ? 1 : 0.75}
                    >
                      <View style={[styles.templateDot, { backgroundColor: t.color }]} />
                      <Typography
                        variant="body"
                        color={added ? colors.textTertiary : colors.text}
                        style={{ flex: 1 }}
                      >
                        {t.name}
                      </Typography>
                      {added
                        ? <Typography variant="caption" color={colors.correct}>✓ Ajoutée</Typography>
                        : <Typography variant="caption" color={colors.primary}>→</Typography>
                      }
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}

            <TouchableOpacity style={styles.manageLibraryRow} onPress={() => { handleClose(); onManage(); }}>
              <Typography variant="caption" color={colors.primary}>⚙️ Gérer la bibliothèque →</Typography>
            </TouchableOpacity>
          </>
          )}
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

// ─── Main screen ──────────────────────────────────────────────────────────────
export const PlanningScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { todaySession, isLoading, isSaving, persist, persistAsync, refetch } = usePlanningProgress();
  const { data: history = [] } = usePlanningHistory(30);
  const { templates } = useTaskTemplates();

  // Local state
  const [zetamachInput, setZetamachInput] = useState('');
  const [todayBest, setTodayBest] = useState<number | null>(null);
  const [tasks, setTasks] = useState<PlanningTask[]>([]);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [pickerVisible, setPickerVisible] = useState(false);
  // Track the last session ID we synced from, to avoid overwriting unsaved local changes
  const lastSyncedId = useRef<string | null>(null);

  // On focus: just refetch in background (don't reset local state)
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  // Sync local state only when server session changes (new or different row)
  useEffect(() => {
    if (isLoading) return;
    const sessionKey = todaySession?.id ?? 'empty';
    if (lastSyncedId.current === sessionKey) return;
    lastSyncedId.current = sessionKey;
    setTodayBest(todaySession?.zetamach_score ?? null);
    setZetamachInput(
      todaySession?.zetamach_score != null ? String(todaySession.zetamach_score) : ''
    );
    setTasks((todaySession?.tasks ?? []) as PlanningTask[]);
  }, [isLoading, todaySession]);

  const persistState = (newTasks: PlanningTask[], newBest: number | null) => {
    persist(null, [], newBest, newTasks);
  };

  // ── Zetamac ──────────────────────────────────────────────────────────────
  const handleSaveZetamach = () => {
    const val = parseInt(zetamachInput, 10);
    if (isNaN(val) || val <= 0) {
      Alert.alert('Score invalide', 'Entrez un nombre entier positif.');
      return;
    }
    const newBest = todayBest !== null ? Math.max(val, todayBest) : val;
    setTodayBest(newBest);
    setZetamachInput(String(newBest));
    persistState(tasks, newBest);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2000);
  };

  // ── Tasks ────────────────────────────────────────────────────────────────
  const alreadyAddedIds = new Set(tasks.map((t) => t.template_id));

  // Called from AddTaskModal after user confirms template + time
  const handleAddConfirmed = async (
    templateId: string, name: string, color: string, minutes: number | null
  ) => {
    const newTasks: PlanningTask[] = [
      ...tasks,
      { id: generateId(), template_id: templateId, name, color, time_minutes: minutes, done: false },
    ];
    setTasks(newTasks);
    setPickerVisible(false);
    // Await the save so we're sure it's in the DB before the user navigates away
    try {
      await persistAsync(null, [], todayBest, newTasks);
      // Update lastSyncedId so the sync useEffect doesn't overwrite local state
      // (the mutation's onSuccess will update the cache + session id)
    } catch {
      // Error toast is shown by the hook's onError
    }
  };

  const handleToggleTask = (id: string) => {
    const newTasks = tasks.map((t) => t.id === id ? { ...t, done: !t.done } : t);
    setTasks(newTasks);
    persistState(newTasks, todayBest);
  };

  const handleTimeChange = (id: string, minutes: number | null) => {
    const newTasks = tasks.map((t) => t.id === id ? { ...t, time_minutes: minutes } : t);
    setTasks(newTasks);
    persistState(newTasks, todayBest);
  };

  const handleDeleteTask = (id: string) => {
    const newTasks = tasks.filter((t) => t.id !== id);
    setTasks(newTasks);
    persistState(newTasks, todayBest);
  };

  // ── History stats ────────────────────────────────────────────────────────
  const withScore = history.filter((s) => s.zetamach_score != null);
  const allTimeMax = withScore.length > 0 ? Math.max(...withScore.map((s) => s.zetamach_score!)) : null;
  const historicalAvg = withScore.length > 0
    ? Math.round(withScore.reduce((a, s) => a + s.zetamach_score!, 0) / withScore.length)
    : null;

  const doneTasks = tasks.filter((t) => t.done).length;
  const totalTime = tasks.reduce((s, t) => s + (t.time_minutes ?? 0), 0);

  if (isLoading && lastSyncedId.current === null) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.centered}><ActivityIndicator color={colors.primary} /></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Typography variant="bodyBold" color={colors.primary}>← Back</Typography>
          </TouchableOpacity>
          <Typography variant="h2" color={colors.text}>Planning du jour</Typography>
          <Typography variant="body" color={colors.textSecondary}>{formatDate()}</Typography>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Zetamac ─────────────────────────────────────────────────── */}
          <Card style={styles.zetamacCard}>
            <View style={styles.zetamacHeader}>
              <Typography variant="h3">⚡ Zetamac</Typography>
              {todayBest !== null && (
                <View style={styles.bestBadge}>
                  <Typography variant="captionBold" color={colors.background}>
                    Meilleur aujourd'hui : {todayBest}
                  </Typography>
                </View>
              )}
            </View>

            <Typography variant="caption" color={colors.textSecondary}>
              Seul le meilleur score de la journée est conservé.
            </Typography>

            <View style={styles.zetamacRow}>
              <TextInput
                style={styles.zetamacInput}
                placeholder="Score..."
                placeholderTextColor={colors.textTertiary}
                value={zetamachInput}
                onChangeText={setZetamachInput}
                keyboardType="number-pad"
                returnKeyType="done"
                onSubmitEditing={handleSaveZetamach}
              />
              <TouchableOpacity
                style={[styles.saveBtn, savedFeedback && styles.saveBtnDone]}
                onPress={handleSaveZetamach}
                activeOpacity={0.8}
              >
                <Typography variant="bodyBold" color={colors.background}>
                  {savedFeedback ? '✓' : 'Sauver'}
                </Typography>
              </TouchableOpacity>
            </View>

            {withScore.length > 0 && (
              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <Typography variant="h3" color="#FFD700">{allTimeMax}</Typography>
                  <Typography variant="caption" color={colors.textSecondary}>Record</Typography>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statBox}>
                  <Typography variant="h3" color={colors.text}>{historicalAvg}</Typography>
                  <Typography variant="caption" color={colors.textSecondary}>Moyenne ({withScore.length}j)</Typography>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statBox}>
                  <Typography variant="h3" color={colors.textSecondary}>{withScore.length}</Typography>
                  <Typography variant="caption" color={colors.textSecondary}>Sessions</Typography>
                </View>
              </View>
            )}
          </Card>

          {/* ── Tasks ────────────────────────────────────────────────────── */}
          <View style={styles.sectionRow}>
            <View>
              <Typography variant="h3" color={colors.text}>📋 Tâches du jour</Typography>
              {tasks.length > 0 && (
                <Typography variant="caption" color={colors.textSecondary}>
                  {doneTasks}/{tasks.length} faites
                  {totalTime > 0 ? ` · ${totalTime} min` : ''}
                </Typography>
              )}
            </View>
            <TouchableOpacity
              style={styles.addTaskBtn}
              onPress={() => setPickerVisible(true)}
              activeOpacity={0.8}
            >
              <Typography variant="bodyBold" color={colors.background}>+ Ajouter</Typography>
            </TouchableOpacity>
          </View>

          {tasks.length === 0 ? (
            <View style={styles.emptyTasks}>
              <Typography variant="body" color={colors.textTertiary} style={{ textAlign: 'center' }}>
                Aucune tâche pour aujourd'hui.{'\n'}
                Appuyez sur "+ Ajouter" pour en choisir dans votre bibliothèque.
              </Typography>
              <TouchableOpacity
                style={styles.libraryLink}
                onPress={() => navigation.navigate('TaskLibrary')}
              >
                <Typography variant="captionBold" color={colors.primary}>
                  📚 Gérer la bibliothèque →
                </Typography>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.taskList}>
              {tasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  onToggle={() => handleToggleTask(task.id)}
                  onTimeChange={(m) => handleTimeChange(task.id, m)}
                  onDelete={() => handleDeleteTask(task.id)}
                />
              ))}
              <TouchableOpacity
                style={styles.libraryLink}
                onPress={() => navigation.navigate('TaskLibrary')}
              >
                <Typography variant="captionBold" color={colors.primary}>
                  ⚙️ Gérer la bibliothèque →
                </Typography>
              </TouchableOpacity>
            </View>
          )}

          {/* ── Historique Zetamac ───────────────────────────────────────── */}
          {withScore.length > 0 && (
            <>
              <Typography variant="h3" color={colors.text} style={styles.historyTitle}>
                📈 Historique Zetamac
              </Typography>
              <Card style={styles.historyCard}>
                {history
                  .filter((s) => s.zetamach_score != null)
                  .map((session) => {
                    const d = new Date(session.date + 'T00:00:00');
                    const dateLabel = d.toLocaleDateString('fr-FR', {
                      weekday: 'short', day: 'numeric', month: 'short',
                    });
                    const isRecord = session.zetamach_score === allTimeMax;
                    return (
                      <View key={session.id} style={styles.historyRow}>
                        <Typography variant="caption" color={colors.textSecondary} style={{ flex: 1 }}>
                          {dateLabel}
                        </Typography>
                        <View style={styles.historyRight}>
                          {isRecord && (
                            <View style={styles.recordBadge}>
                              <Typography variant="captionBold" color={colors.background}>🏆</Typography>
                            </View>
                          )}
                          <Typography variant="bodyBold" color={isRecord ? '#FFD700' : colors.text}>
                            {session.zetamach_score}
                          </Typography>
                        </View>
                      </View>
                    );
                  })}
              </Card>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Add task modal (2-step: pick template → enter time → confirm) */}
      <AddTaskModal
        visible={pickerVisible}
        templates={templates}
        alreadyAdded={alreadyAddedIds}
        isSaving={isSaving}
        onConfirm={handleAddConfirmed}
        onClose={() => setPickerVisible(false)}
        onManage={() => navigation.navigate('TaskLibrary')}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    padding: 20, paddingBottom: 12,
    borderBottomWidth: 1, borderBottomColor: colors.border, gap: 4,
  },
  backButton: { marginBottom: 8 },
  content: { padding: 16, paddingBottom: 80, gap: 14 },

  // Zetamac
  zetamacCard: { padding: 16, gap: 10 },
  zetamacHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  bestBadge: {
    backgroundColor: colors.correct, borderRadius: 12,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  zetamacRow: { flexDirection: 'row', gap: 10 },
  zetamacInput: {
    flex: 1, backgroundColor: colors.surfaceLight, borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 12, color: colors.text,
    fontSize: 18, fontWeight: '700', borderWidth: 1, borderColor: colors.border,
  },
  saveBtn: {
    backgroundColor: colors.primary, borderRadius: 12,
    paddingHorizontal: 20, paddingVertical: 12, justifyContent: 'center', alignItems: 'center',
  },
  saveBtnDone: { backgroundColor: colors.correct },
  statsRow: {
    flexDirection: 'row', justifyContent: 'space-around',
    backgroundColor: colors.surfaceLight, borderRadius: 12, paddingVertical: 12,
  },
  statBox: { alignItems: 'center', gap: 4, flex: 1 },
  statDivider: { width: 1, backgroundColor: colors.border },

  // Tasks section
  sectionRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  addTaskBtn: {
    backgroundColor: colors.primary, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 8,
  },
  emptyTasks: {
    padding: 20, backgroundColor: colors.surface, borderRadius: 12,
    alignItems: 'center', gap: 12,
  },
  libraryLink: { alignItems: 'center', paddingVertical: 8 },
  taskList: { gap: 8 },

  // Task row
  taskRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface, borderRadius: 12,
    borderWidth: 1, borderColor: colors.border, overflow: 'hidden', gap: 10,
    paddingRight: 10, minHeight: 52,
  },
  taskRowDone: { borderColor: colors.correct + '40', backgroundColor: colors.correct + '08' },
  taskColorStrip: { width: 5, alignSelf: 'stretch' },
  taskCheckbox: {
    width: 24, height: 24, borderRadius: 6, borderWidth: 2,
    borderColor: colors.border, justifyContent: 'center', alignItems: 'center',
  },
  taskCheckboxDone: { backgroundColor: colors.correct, borderColor: colors.correct },
  taskName: { flex: 1, paddingVertical: 10 },
  taskNameDone: { textDecorationLine: 'line-through' },
  timeInputWrapper: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  timeInput: {
    width: 48, backgroundColor: colors.surfaceLight, borderRadius: 8,
    paddingHorizontal: 6, paddingVertical: 6, color: colors.text,
    fontSize: 13, textAlign: 'center', borderWidth: 1, borderColor: colors.border,
  },
  deleteBtn: { padding: 4 },

  // History
  historyTitle: { marginTop: 4 },
  historyCard: { padding: 0, overflow: 'hidden' },
  historyRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  historyRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  recordBadge: {
    backgroundColor: '#B8860B', borderRadius: 8, paddingHorizontal: 6, paddingVertical: 3,
  },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 20, paddingBottom: 40, gap: 16,
  },
  modalHandle: {
    width: 40, height: 4, backgroundColor: colors.border,
    borderRadius: 2, alignSelf: 'center', marginBottom: 4,
  },
  modalTitle: {},
  modalEmpty: { alignItems: 'center', paddingVertical: 24, gap: 12 },
  manageBtn: { paddingVertical: 8 },
  templateItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 14, paddingHorizontal: 4,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  templateItemAdded: { opacity: 0.5 },
  templateDot: { width: 16, height: 16, borderRadius: 8 },
  manageLibraryRow: {
    alignItems: 'center', paddingTop: 4,
    borderTopWidth: 1, borderTopColor: colors.border,
  },

  // Step 2 styles
  stepHeader: { marginBottom: 12 },
  pendingTaskPreview: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: colors.surfaceLight, borderRadius: 12,
    padding: 14, borderWidth: 1, borderColor: colors.border,
  },
  minutesInput: {
    backgroundColor: colors.surfaceLight, borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 14, color: colors.text,
    fontSize: 22, fontWeight: '700', textAlign: 'center',
    borderWidth: 1, borderColor: colors.border, marginBottom: 16,
  },
  confirmBtn: {
    backgroundColor: colors.correct, borderRadius: 14,
    paddingVertical: 16, alignItems: 'center', justifyContent: 'center',
    marginBottom: 8,
  },
});
