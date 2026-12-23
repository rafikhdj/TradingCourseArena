import React, { useCallback, useEffect, useState } from "react";
import {
  AppState,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { TrainingStackParamList } from "../../navigation/types";
import { useAuth } from "../../hooks/useAuth";
import { colors } from "../../theme/colors";
import {
  categories,
  changeWorkout,
  dayKey,
  emptyState,
  isDone,
  nextStep,
  realization,
  subscribeWorkouts,
  timed,
  uniqueId,
  units,
  updateWorkouts,
  weekToDate,
  encouragementFor,
} from "../../services/workouts";
import type {
  Category,
  Workout,
  WorkoutLaunch,
  WorkoutState,
  StepSettings,
} from "../../services/workouts";
import {
  defaultStepSettings,
  stepSettingsSummary,
  validStepSettings,
  workoutDestination,
} from "../../services/workoutSettings";
import { WorkoutStepOptions } from "../../components/WorkoutStepOptions";
import { WorkoutNotificationSettings } from "./WorkoutNotificationSettings";
import {WorkoutDashboard} from '../../components/WorkoutDashboard';
import {WorkoutEncouragement} from '../../components/WorkoutEncouragement';

const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const dayOrder = [1, 2, 3, 4, 5, 6, 0];

function Action({
  label,
  action,
  primary = false,
  disabled = false,
}: {
  label: string;
  action: () => void;
  primary?: boolean;
  disabled?: boolean;
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      disabled={disabled}
      onPress={action}
      style={[s.action, primary && s.primary, disabled && s.dim]}
    >
      <Text style={primary ? s.primaryLabel : s.accent}>{label}</Text>
    </TouchableOpacity>
  );
}

export function WorkoutScreen() {
  const nav =
    useNavigation<NativeStackNavigationProp<TrainingStackParamList>>();
  const { user } = useAuth();
  const userId = user?.id;
  const [state, setState] = useState<WorkoutState>(emptyState);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Workout | null>(null);
  const [view, setView] = useState<
    "list" | "history" | "notifications" | "session"
  >("list");
  const [workoutId, setWorkoutId] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [today, setToday] = useState(dayKey);

  useFocusEffect(
    useCallback(() => {
      if (!userId) return;
      let active = true;
      const refresh = () => {
        setToday(dayKey());
        void updateWorkouts(userId)
          .then((value) => {
            if (active) {
              setState(value);
              setReady(true);
            }
          })
          .catch(() => {
            if (active)
              setError(
                "Could not load workouts. Please reopen Training to retry.",
              );
          });
      };
      refresh();
      const sub = AppState.addEventListener("change", (value) => {
        if (value === "active") refresh();
      });
      const interval = setInterval(() => {
        if (dayKey() !== today) refresh();
      }, 15000);
      const unsub = subscribeWorkouts(userId, refresh);
      return () => {
        active = false;
        sub.remove();
        clearInterval(interval);
        unsub();
      };
    }, [userId, today]),
  );

  useEffect(() => {
    setReady(false);
    setView("list");
    setEditing(null);
  }, [userId]);

  function openView(value: typeof view) {
    setError("");
    setDeleting(null);
    setView(value);
  }
  async function save(id: string, w: Workout | null) {
    if (!userId || busy) return false;
    setBusy(true);
    try {
      setState(
        await updateWorkouts(userId, (prev) => changeWorkout(prev, id, w)),
      );
      setError("");
      return true;
    } catch {
      setError("Could not save your changes. Please try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  function newWorkout() {
    setError("");
    setEditing({
      id: uniqueId(),
      name: "",
      days: [0, 1, 2, 3, 4, 5, 6],
      enabled: true,
      steps: [],
    });
  }
  function add(category: Category) {
    setEditing(
      (prev) =>
        prev && {
          ...prev,
          steps: [
            ...prev.steps,
            {
              id: uniqueId(),
              category,
              target: 1,
              seconds: timed(category) ? 120 : undefined,
              settings: defaultStepSettings(category),
            },
          ],
        },
    );
  }
  function setSettings(id: string, settings: StepSettings) {
    setEditing(
      (prev) =>
        prev && {
          ...prev,
          steps: prev.steps.map((step) =>
            step.id === id ? { ...step, settings } : step,
          ),
        },
    );
  }
  function move(i: number, by: number) {
    setEditing((prev) => {
      if (!prev || i + by < 0 || i + by >= prev.steps.length) return prev;
      const steps = [...prev.steps];
      [steps[i], steps[i + by]] = [steps[i + by], steps[i]];
      return { ...prev, steps };
    });
  }
  function setNumber(id: string, field: "target" | "seconds", value: string) {
    const cap = field === "seconds" ? 1800 : 100;
    const n = Math.min(cap, Number(value.replace(/[^0-9]/g, "")) || 0);
    setEditing(
      (prev) =>
        prev && {
          ...prev,
          steps: prev.steps.map((step) =>
            step.id === id ? { ...step, [field]: n } : step,
          ),
        },
    );
  }

  const rows = state.history[today] ?? {};
  const row = rows[workoutId];
  const step = row && nextStep(row);
  const live = state.workouts.find((w) => w.id === workoutId);
  const daily = realization(state, [today]);
  const weekly = realization(state, weekToDate());
  const nextWorkout=state.workouts.find(w=>w.enabled&&rows[w.id]&&!isDone(rows[w.id]));
  const rate = ({ done, total }: { done: number; total: number }) =>
    total ? Math.round((done / total) * 100) + "%" : "—";
  const launch = () => {
    if (!step || !row || !userId || !live?.enabled || dayKey() !== today)
      return;
    const workout: WorkoutLaunch = {
      userId,
      workoutId,
      stepId: step.id,
      day: today,
      attemptId: uniqueId(),
    };
    try {
      const destination = workoutDestination(
        step,
        workout,
        step.target - (row.counts[step.id] ?? 0),
      );
      if (destination.screen === "MentalMathQuiz")
        nav.navigate("MentalMathQuiz", destination.params);
      else if (destination.screen === "MarketMakingSetup")
        nav.navigate("MarketMakingSetup", destination.params);
      else nav.navigate("PracticeSetup", destination.params);
    } catch {
      setError(
        "This exercise has invalid options. Edit the workout to choose its settings.",
      );
    }
  };

  if (view === "notifications" && userId)
    return (
      <WorkoutNotificationSettings
        context={{
          userId,
          workouts: state.workouts,
          incompleteToday: daily.done < daily.total,
        }}
        onBack={() => openView("list")}
      />
    );
  return (
    <SafeAreaView style={s.root} edges={["top"]}>
      <ScrollView
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
      >
        <Action
          label={
            editing || view !== "list" ? "Back to workouts" : "Back to Training"
          }
          action={() => {
            if (editing) {
              setEditing(null);
              setError("");
            } else if (view !== "list") openView("list");
            else nav.goBack();
          }}
        />
        {error !== "" && (
          <Text accessibilityRole="alert" style={s.warning}>
            {error}
          </Text>
        )}
        {!ready ? (
          <Text style={s.muted}>Loading workouts…</Text>
        ) : editing ? (
          <View style={s.card}>
            <Text style={s.title}>
              {state.workouts.some((w) => w.id === editing.id)
                ? "Edit workout"
                : "Create workout"}
            </Text>
            {!!rows[editing.id]?.attempts.length && (
              <Text style={s.muted}>
                Today's workout is already in progress. These changes apply from
                the next scheduled day.
              </Text>
            )}
            <TextInput
              accessibilityLabel="Workout name"
              style={s.input}
              placeholder="Workout name"
              placeholderTextColor={colors.textSecondary}
              value={editing.name}
              maxLength={70}
              onChangeText={(name) => setEditing({ ...editing, name })}
            />
            <Text style={s.label}>Repeat on</Text>
            <View style={s.wrap}>
              {dayOrder.map((i) => (
                <TouchableOpacity
                  key={i}
                  accessibilityRole="button"
                  accessibilityState={{ selected: editing.days.includes(i) }}
                  onPress={() =>
                    setEditing({
                      ...editing,
                      days: editing.days.includes(i)
                        ? editing.days.filter((d) => d !== i)
                        : [...editing.days, i],
                    })
                  }
                  style={[s.day, editing.days.includes(i) && s.primary]}
                >
                  <Text
                    style={editing.days.includes(i) ? s.primaryLabel : s.label}
                  >
                    {days[i]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={s.label}>
              Add exercises in the order you want to train
            </Text>
            <View style={s.wrap}>
              {categories.map((c) => (
                <Action
                  key={c}
                  label={"Add " + c}
                  action={() => add(c)}
                  disabled={editing.steps.length >= 20}
                />
              ))}
            </View>
            {editing.steps.map((item, i) => (
              <View style={s.exercise} key={item.id}>
                <Text style={s.label}>
                  {i + 1}. {item.category}
                </Text>
                <WorkoutStepOptions
                  step={item}
                  index={i}
                  onChange={(settings) => setSettings(item.id, settings)}
                />
                <View style={s.row}>
                  <Text style={s.label}>
                    {units(item.category) === "questions"
                      ? "Number of questions"
                      : `Target (${units(item.category)})`}
                  </Text>
                  <TextInput
                    accessibilityLabel={item.category + (units(item.category) === "questions" ? " number of questions " : " target ") + (i + 1)}
                    keyboardType="number-pad"
                    style={s.number}
                    value={item.target ? String(item.target) : ""}
                    onChangeText={(v) => setNumber(item.id, "target", v)}
                  />
                </View>
                {units(item.category) === "questions" && <>
                  <View style={s.wrap}>
                    {[1, 5, 10, 20].map(count => (
                      <TouchableOpacity
                        key={count}
                        accessibilityRole="button"
                        accessibilityLabel={`${item.category} ${count} questions ${i + 1}`}
                        accessibilityState={{selected:item.target === count}}
                        onPress={() => setNumber(item.id, "target", String(count))}
                        style={[s.action, item.target === count && s.primary]}
                      >
                        <Text style={item.target === count ? s.primaryLabel : s.accent}>
                          {count} {count === 1 ? "question" : "questions"}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <Text style={s.muted}>Choose 1–100 questions for this block. Only submitted answers count.</Text>
                </>}
                {timed(item.category) && (
                  <View style={s.row}>
                    <Text style={s.muted}>Seconds per session</Text>
                    <TextInput
                      accessibilityLabel={item.category + " seconds " + (i + 1)}
                      keyboardType="number-pad"
                      style={s.number}
                      value={item.seconds ? String(item.seconds) : ""}
                      onChangeText={(v) => setNumber(item.id, "seconds", v)}
                    />
                  </View>
                )}
                <View style={s.wrap}>
                  <Action
                    label="Move up"
                    action={() => move(i, -1)}
                    disabled={i === 0}
                  />
                  <Action
                    label="Move down"
                    action={() => move(i, 1)}
                    disabled={i === editing.steps.length - 1}
                  />
                  <Action
                    label="Remove"
                    action={() =>
                      setEditing({
                        ...editing,
                        steps: editing.steps.filter((x) => x.id !== item.id),
                      })
                    }
                  />
                </View>
              </View>
            ))}
            <Action
              label="Save workout"
              disabled={busy}
              primary
              action={async () => {
                if (
                  !editing.name.trim() ||
                  !editing.days.length ||
                  !editing.steps.length ||
                  editing.steps.some(
                    (x) =>
                      x.target < 1 ||
                      !validStepSettings(x) ||
                      (timed(x.category) && !(x.seconds && x.seconds >= 5)),
                  )
                ) {
                  setError(
                    "Enter a name, choose days and add valid targets (timed sessions: 5–1800 seconds).",
                  );
                  return;
                }
                if (
                  await save(editing.id, {
                    ...editing,
                    name: editing.name.trim(),
                  })
                )
                  setEditing(null);
              }}
            />
          </View>
        ) : view === "history" ? (
          <>
            <Text style={s.title}>Workout history</Text>
            <View style={s.card}>
              <Text style={s.label}>
                Today: {rate(daily)} · {daily.done}/{daily.total} workouts
              </Text>
              <Text style={s.label}>
                This week: {rate(weekly)} · {weekly.done}/{weekly.total}{" "}
                workouts
              </Text>
              <Text style={s.muted}>
                Based on workouts scheduled through today · week starts Monday.
              </Text>
            </View>
            {Object.keys(state.history)
              .sort()
              .reverse()
              .flatMap((day) =>
                Object.values(state.history[day]).map((entry) => (
                  <View key={day + entry.workout.id} style={s.card}>
                    <Text style={s.label}>{entry.workout.name}</Text>
                    <Text style={s.muted}>
                      {day} ·{" "}
                      {isDone(entry)
                        ? "Completed"
                        : entry.attempts.length && day === today
                          ? "In progress"
                          : "Not completed"}
                    </Text>
                    {entry.workout.steps.map((item) => (
                      <View key={item.id}>
                        <Text style={s.muted}>
                          {item.category} · {entry.counts[item.id] ?? 0}/
                          {item.target} {units(item.category)}
                        </Text>
                        <Text style={s.muted}>{stepSettingsSummary(item)}</Text>
                      </View>
                    ))}
                  </View>
                )),
              )}
          </>
        ) : view === "session" ? (
          <>
            <Text style={s.title}>{row?.workout.name ?? "Workout"}</Text>
            {row ? (
              <View style={s.card}>
                <Text style={s.label}>
                  {isDone(row)
                    ? "Workout completed"
                    : row.attempts.length
                      ? "Workout in progress"
                      : "Ready to train"}
                </Text>
                {isDone(row)&&<WorkoutEncouragement message={encouragementFor(row,today)!} name={row.workout.name}/>}
                {row.workout.steps.map((item, i) => (
                  <View key={item.id}>
                    <Text style={s.muted}>
                      {i + 1}. {item.category} · {row.counts[item.id] ?? 0}/
                      {item.target} {units(item.category)}
                    </Text>
                    <Text style={s.muted}>{stepSettingsSummary(item)}</Text>
                  </View>
                ))}
                {step && live?.enabled && (
                  <>
                    <Text style={s.label}>Up next: {step.category}</Text>
                    <Action label="Start exercise" primary action={launch} />
                  </>
                )}
              </View>
            ) : (
              <Text style={s.muted}>No workout scheduled today.</Text>
            )}
          </>
        ) : (
          <>
            <Text style={s.title}>Daily Workouts</Text>
            <Text style={s.muted}>Your routine, your progress. Keep showing up.</Text>
            <WorkoutDashboard state={state} onStart={nextWorkout?()=>{setWorkoutId(nextWorkout.id);openView('session');}:undefined}/>
            <Action label="Create workout" primary action={newWorkout} />
            <View style={s.wrap}>
              <Action label="History" action={() => openView("history")} />
              <Action
                label="Notifications"
                action={() => openView("notifications")}
              />
            </View>
            {!state.workouts.length && (
              <Text style={s.muted}>
                Create an ordered routine and we’ll count completed exercises
                automatically.
              </Text>
            )}
            {state.workouts.map((w) => {
              const scheduled = rows[w.id];
              return (
                <View style={s.card} key={w.id}>
                  <Text style={s.label}>{w.name}</Text>
                  <Text style={s.muted}>
                    {!w.enabled
                      ? "Disabled"
                      : !scheduled
                        ? "Rest day"
                        : isDone(scheduled)
                          ? "Completed today"
                          : "Scheduled today"}{" "}
                    ·{" "}
                    {dayOrder
                      .filter((i) => w.days.includes(i))
                      .map((i) => days[i])
                      .join(", ")}
                  </Text>
                  {(scheduled?.workout.steps ?? w.steps).map((item, i) => (
                    <View key={item.id}>
                      <Text style={s.muted}>
                        {i + 1}. {item.category} ·{" "}
                        {scheduled?.counts[item.id] ?? 0}/{item.target}{" "}
                        {units(item.category)}
                      </Text>
                      <Text style={s.muted}>{stepSettingsSummary(item)}</Text>
                    </View>
                  ))}
                  {w.enabled && scheduled && (
                    <Action
                      label={
                        isDone(scheduled)
                          ? "View completed workout"
                          : scheduled.attempts.length
                            ? "Resume workout"
                            : "Start workout"
                      }
                      primary
                      action={() => {
                        setWorkoutId(w.id);
                        openView("session");
                      }}
                    />
                  )}
                  <View style={s.wrap}>
                    <Action
                      label="Edit"
                      action={() => {
                        setError("");
                        setEditing(w);
                      }}
                    />
                    <Action
                      label={w.enabled ? "Disable" : "Enable"}
                      disabled={busy}
                      action={() => {
                        void save(w.id, { ...w, enabled: !w.enabled });
                      }}
                    />
                    <Action label="Delete" action={() => setDeleting(w.id)} />
                  </View>
                  {deleting === w.id && (
                    <View style={s.exercise}>
                      <Text style={s.label}>
                        Delete this workout? Its past history will be kept.
                      </Text>
                      <View style={s.wrap}>
                        <Action
                          label="Cancel"
                          action={() => setDeleting(null)}
                        />
                        <Action
                          label="Confirm deletion"
                          disabled={busy}
                          action={async () => {
                            if (await save(w.id, null)) setDeleting(null);
                          }}
                        />
                      </View>
                    </View>
                  )}
                </View>
              );
            })}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: 18, gap: 12, paddingBottom: 32 },
  title: { color: colors.text, fontSize: 26, fontWeight: "800" },
  label: { color: colors.text, fontSize: 15, fontWeight: "700" },
  muted: { color: colors.textSecondary, fontSize: 14, lineHeight: 20 },
  warning: { color: "#ff9c92", fontSize: 14 },
  accent: { color: colors.primary, fontWeight: "700" },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 6,
  },
  card: {
    backgroundColor: colors.surfaceLight,
    borderRadius: 14,
    padding: 14,
    gap: 11,
  },
  exercise: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
    gap: 6,
  },
  action: {
    paddingHorizontal: 10,
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 9,
    borderWidth: 1,
    borderColor: colors.border,
  },
  primary: { backgroundColor: colors.primary, borderColor: colors.primary },
  primaryLabel: { color: colors.background, fontWeight: "800" },
  dim: { opacity: 0.38 },
  day: {
    flex: 1,
    minWidth: 38,
    minHeight: 42,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    borderColor: colors.border,
  },
  input: {
    color: colors.text,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    minHeight: 44,
  },
  number: {
    color: colors.text,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 7,
    minWidth: 64,
    textAlign: "center",
  },
});
