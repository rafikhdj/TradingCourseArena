import type {
  Category,
  Step,
  StepSettings,
  WorkoutLaunch,
} from "./workoutModel";
import type { TrainingStackParamList } from "../navigation/types";
import { MENTAL_MATH_METHODS } from "../data/mentalMathMethods";

export const workoutOperations = [
  "addition",
  "subtraction",
  "multiplication",
  "division",
] as const;
export const workoutOperationLabels = {
  addition: "Addition",
  subtraction: "Subtraction",
  multiplication: "Multiplication",
  division: "Division",
};
export function defaultStepSettings(category: Category): StepSettings {
  if (category === "Mental Math")
    return {
      mode: "easy",
      operations: [...workoutOperations],
      multSize: "1x1",
      methodIds: MENTAL_MATH_METHODS.map((m) => m.id),
    };
  if (category === "Zetamac")
    return { operations: [...workoutOperations], multSize: "classic" };
  if (category === "Market Making")
    return { spreadType: "20", scenarioCategory: "all", preferUnplayed: true };
  return { difficulty: "all" };
}
export function settingsForStep(step: Step): StepSettings {
  const defaults = defaultStepSettings(step.category);
  // Earlier workouts used Easy with the generator's implicit 2x2 multiplication.
  if (step.category === "Mental Math" && !step.settings)
    defaults.multSize = "2x2";
  return { ...defaults, ...step.settings };
}
export function validStepSettings(step: Step): boolean {
  const settings = settingsForStep(step);
  if (
    step.category === "Mental Math" &&
    !["easy", "hard", "cours"].includes(settings.mode ?? "")
  )
    return false;
  if (step.category === "Mental Math" && settings.mode === "cours")
    return (
      !!settings.methodIds?.length &&
      settings.methodIds.every((id) =>
        MENTAL_MATH_METHODS.some((m) => m.id === id),
      )
    );
  if (
    step.category === "Zetamac" ||
    (step.category === "Mental Math" && settings.mode === "easy")
  ) {
    return (
      !!settings.operations?.length &&
      settings.operations.every((op) => workoutOperations.includes(op)) &&
      (step.category === "Zetamac"
        ? ["classic", "1x1", "1x2", "2x2"]
        : ["1x1", "1x2", "2x2"]
      ).includes(settings.multSize ?? "")
    );
  }
  if (step.category === "Market Making")
    return (
      ["predefined", "5", "10", "20"].includes(settings.spreadType ?? "") &&
      ["all", "fact", "guesstimate"].includes(
        settings.scenarioCategory ?? "",
      ) &&
      typeof settings.preferUnplayed === "boolean"
    );
  if (step.category !== "Mental Math")
    return ["all", "easy", "medium", "hard"].includes(
      settings.difficulty ?? "",
    );
  return true;
}
const topicByCategory = {
  Probability: "probability",
  Brainteasers: "brainteaser",
  Derivatives: "derivatives",
} as const;
type Destination = {
  [K in "MentalMathQuiz" | "PracticeSetup" | "MarketMakingSetup"]: {
    screen: K;
    params: NonNullable<TrainingStackParamList[K]>;
  };
}["MentalMathQuiz" | "PracticeSetup" | "MarketMakingSetup"];
export function workoutDestination(
  step: Step,
  workout: WorkoutLaunch,
  remaining: number,
): Destination {
  if (!validStepSettings(step))
    throw Error("Choose valid exercise options before starting.");
  const options = settingsForStep(step);
  if (step.category === "Mental Math" || step.category === "Zetamac") {
    const mode =
      step.category === "Zetamac" ? "zetamac" : (options.mode ?? "easy");
    return {
      screen: "MentalMathQuiz",
      params: {
        mode,
        durationSeconds: step.seconds ?? 120,
        workout,
        operations:
          mode === "easy" || mode === "zetamac"
            ? options.operations
            : undefined,
        multSize:
          mode === "easy" || mode === "zetamac"
            ? options.multSize === "classic"
              ? undefined
              : options.multSize
            : undefined,
        methodIds: mode === "cours" ? options.methodIds : undefined,
      },
    };
  }
  if (step.category === "Market Making")
    return {
      screen: "MarketMakingSetup",
      params: {
        workout,
        spreadType: options.spreadType,
        category: options.scenarioCategory,
        preferUnplayed: options.preferUnplayed,
      },
    };
  return {
    screen: "PracticeSetup",
    params: {
      topic: topicByCategory[step.category],
      numberOfQuestions: remaining,
      difficulty: options.difficulty,
      workout,
    },
  };
}
export function stepSettingsSummary(step: Step): string {
  const options = settingsForStep(step);
  if (step.category === "Mental Math") {
    if (options.mode === "hard") return "Hard · advanced mixed calculations";
    if (options.mode === "cours")
      return `Course · ${options.methodIds?.length ?? 0} methods`;
    return `Easy · ${options.operations?.map((op) => ({ addition: "+", subtraction: "−", multiplication: "×", division: "÷" })[op]).join(" ")}${options.operations?.includes("multiplication") ? " · " + options.multSize?.replace("x", "×") : ""}`;
  }
  if (step.category === "Zetamac")
    return `${options.operations?.map((op) => workoutOperationLabels[op]).join(", ")} · ${options.multSize === "classic" ? "Classic" : options.multSize?.replace("x", "×")}`;
  if (step.category === "Market Making")
    return `${options.scenarioCategory === "all" ? "All types" : options.scenarioCategory === "fact" ? "Facts" : "Guesstimates"} · ${options.spreadType === "predefined" ? "Predefined spread" : options.spreadType + "% spread"}`;
  return options.difficulty === "all"
    ? "All difficulties"
    : `${options.difficulty?.slice(0, 1).toUpperCase()}${options.difficulty?.slice(1)}`;
}
