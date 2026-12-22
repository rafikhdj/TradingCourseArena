import React from "react";
import { Text, TouchableOpacity, View, StyleSheet, Switch } from "react-native";
import type { Step, StepSettings } from "../services/workoutModel";
import {
  settingsForStep,
  workoutOperations,
  workoutOperationLabels,
} from "../services/workoutSettings";
import { MENTAL_MATH_METHODS } from "../data/mentalMathMethods";
import { colors } from "../theme/colors";

export function WorkoutStepOptions({
  step,
  index,
  onChange,
}: {
  step: Step;
  index: number;
  onChange: (settings: StepSettings) => void;
}) {
  const options = settingsForStep(step);
  const patch = (value: Partial<StepSettings>) =>
    onChange({ ...options, ...value });
  const choose = (
    label: string,
    values: { value: string; label: string }[],
    selected: string,
    set: (value: string) => void,
  ) => (
    <View style={s.section}>
      <Text style={s.label}>{label}</Text>
      <View style={s.wrap}>
        {values.map((item) => (
          <TouchableOpacity
            key={item.value}
            accessibilityRole="button"
            accessibilityLabel={`${step.category} ${label} ${item.label} ${index + 1}`}
            accessibilityState={{ selected: item.value === selected }}
            onPress={() => set(item.value)}
            style={[s.chip, item.value === selected && s.selected]}
          >
            <Text style={item.value === selected ? s.selectedText : s.text}>
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
  const arithmetic =
    step.category === "Zetamac" ||
    (step.category === "Mental Math" && options.mode === "easy");
  return (
    <View style={s.section}>
      {step.category === "Mental Math" &&
        choose(
          "Mode",
          [
            { value: "easy", label: "Easy" },
            { value: "hard", label: "Hard" },
            { value: "cours", label: "Course" },
          ],
          options.mode ?? "easy",
          (mode) => patch({ mode: mode as StepSettings["mode"] }),
        )}
      {step.category === "Mental Math" && options.mode === "hard" && (
        <Text style={s.text}>
          Advanced mixed calculations: decimals, fractions and percentages.
        </Text>
      )}
      {arithmetic && (
        <>
          <Text style={s.label}>Operations</Text>
          <View style={s.wrap}>
            {workoutOperations.map((operation) => {
              const selected = options.operations?.includes(operation) ?? false;
              return (
                <TouchableOpacity
                  key={operation}
                  accessibilityRole="button"
                  accessibilityLabel={`${step.category} operation ${workoutOperationLabels[operation]} ${index + 1}`}
                  accessibilityState={{ selected }}
                  onPress={() => {
                    const current = options.operations ?? [];
                    if (selected && current.length === 1) return;
                    patch({
                      operations: selected
                        ? current.filter((op) => op !== operation)
                        : [...current, operation],
                    });
                  }}
                  style={[s.chip, selected && s.selected]}
                >
                  <Text style={selected ? s.selectedText : s.text}>
                    {workoutOperationLabels[operation]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          {(options.operations?.includes("multiplication") ||
            (step.category === "Zetamac" &&
              options.operations?.includes("division"))) &&
            choose(
              step.category === "Zetamac"
                ? "Multiplication / division"
                : "Multiplication size",
              [
                ...(step.category === "Zetamac"
                  ? [{ value: "classic", label: "Classic" }]
                  : []),
                { value: "1x1", label: "1×1" },
                { value: "1x2", label: "1×2" },
                { value: "2x2", label: "2×2" },
              ],
              options.multSize ?? "1x1",
              (multSize) =>
                patch({ multSize: multSize as StepSettings["multSize"] }),
            )}
          <Text style={s.text}>
            {step.category === "Zetamac" ? "Classic: 2–12 × 2–100. " : ""}1×1:
            2–12 × 2–12 · 1×2: 2–12 × 10–99 · 2×2: 10–99 × 10–99.
          </Text>
        </>
      )}
      {step.category === "Mental Math" && options.mode === "cours" && (
        <>
          <Text style={s.label}>Methods</Text>
          {MENTAL_MATH_METHODS.map((method) => {
            const selected = options.methodIds?.includes(method.id) ?? false;
            return (
              <TouchableOpacity
                key={method.id}
                accessibilityRole="button"
                accessibilityLabel={`Mental Math method ${method.id} ${index + 1}`}
                accessibilityState={{ selected }}
                onPress={() => {
                  const current = options.methodIds ?? [];
                  if (selected && current.length === 1) return;
                  patch({
                    methodIds: selected
                      ? current.filter((id) => id !== method.id)
                      : [...current, method.id],
                  });
                }}
                style={[s.chip, selected && s.selected]}
              >
                <Text style={selected ? s.selectedText : s.text}>
                  {method.title}
                </Text>
              </TouchableOpacity>
            );
          })}
        </>
      )}
      {["Probability", "Brainteasers", "Derivatives"].includes(step.category) &&
        choose(
          "Difficulty",
          [
            { value: "all", label: "All" },
            { value: "easy", label: "Easy" },
            { value: "medium", label: "Medium" },
            { value: "hard", label: "Hard" },
          ],
          options.difficulty ?? "all",
          (difficulty) =>
            patch({ difficulty: difficulty as StepSettings["difficulty"] }),
        )}
      {step.category === "Market Making" && (
        <>
          {choose(
            "Maximum spread",
            [
              { value: "predefined", label: "Predefined" },
              ...["5", "10", "20"].map((value) => ({
                value,
                label: value + "%",
              })),
            ],
            options.spreadType ?? "20",
            (spreadType) =>
              patch({ spreadType: spreadType as StepSettings["spreadType"] }),
          )}
          {choose(
            "Scenario type",
            [
              { value: "all", label: "All" },
              { value: "fact", label: "Fact" },
              { value: "guesstimate", label: "Guesstimate" },
            ],
            options.scenarioCategory ?? "all",
            (scenarioCategory) =>
              patch({
                scenarioCategory:
                  scenarioCategory as StepSettings["scenarioCategory"],
              }),
          )}
          <View style={s.wrap}>
            <Switch
              accessibilityLabel={`Market Making prefer unplayed ${index + 1}`}
              value={options.preferUnplayed ?? true}
              onValueChange={(preferUnplayed) => patch({ preferUnplayed })}
            />
            <Text style={s.text}>Prioritize unplayed scenarios</Text>
          </View>
        </>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  section: { gap: 8 },
  wrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
  },
  label: { color: colors.text, fontWeight: "700" },
  text: { color: colors.textSecondary, fontSize: 13, lineHeight: 19 },
  selectedText: { color: colors.background, fontWeight: "700", fontSize: 13 },
  chip: {
    minHeight: 40,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: "center",
  },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
});
