const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadSource } = require("./helpers/workout-fixture.cjs");
const options = loadSource("services/workoutSettings.ts");
const model = loadSource("services/workoutModel.ts");
const gen = loadSource("utils/mentalMathGenerators.ts");
const token = {
  userId: "alice",
  workoutId: "w",
  stepId: "s",
  day: "2026-12-22",
  attemptId: "a",
};
const step = (category, settings) => ({
  id: "s",
  category,
  target: 3,
  seconds: 60,
  settings,
});
test("all workout categories have launchable defaults; legacy workouts preserve their original behavior", () => {
  for (const c of model.categories)
    assert.ok(
      options.validStepSettings(step(c, options.defaultStepSettings(c))),
      c,
    );
  const old = options.workoutDestination(step("Mental Math"), token, 3);
  assert.equal(old.params.mode, "easy");
  assert.equal(old.params.multSize, "2x2");
  assert.equal(old.params.durationSeconds, 60);
  const z = options.workoutDestination(step("Zetamac"), token, 3);
  assert.equal(z.params.mode, "zetamac");
  assert.equal(z.params.multSize, undefined);
  for (const [category, topic] of [
    ["Probability", "probability"],
    ["Brainteasers", "brainteaser"],
    ["Derivatives", "derivatives"],
  ]) {
    const dest = options.workoutDestination(step(category), token, 2);
    assert.equal(dest.params.topic, topic);
    assert.equal(dest.params.difficulty, "all");
    assert.equal(dest.params.numberOfQuestions, 2);
  }
});
test("selected Easy operations/size, Hard mode, Course methods, quiz levels and market settings reach the actual routes", () => {
  const s = step("Mental Math", {
    ...options.defaultStepSettings("Mental Math"),
    operations: ["multiplication"],
    multSize: "2x2",
  });
  const dest = options.workoutDestination(s, token, 1);
  assert.deepEqual(dest.params.operations, ["multiplication"]);
  assert.equal(dest.params.multSize, "2x2");
  assert.equal(dest.params.workout, token);
  const q = gen.generateTrainingQuestion(dest.params);
  assert.equal(q.metadata.operator, "multiplication");
  assert.ok(q.metadata.operand_a >= 10 && q.metadata.operand_a <= 99);
  assert.equal(q.answer, q.metadata.operand_a * q.metadata.operand_b);
  const hard = options.workoutDestination(
    step("Mental Math", { mode: "hard" }),
    token,
    1,
  );
  assert.equal(hard.params.mode, "hard");
  assert.equal(hard.params.operations, undefined);
  const course = options.workoutDestination(
    step("Mental Math", { mode: "cours", methodIds: ["M6"] }),
    token,
    1,
  );
  assert.deepEqual(course.params.methodIds, ["M6"]);
  assert.match(gen.generateCoursQuestion(course.params).statement, /%/);
  const hardPractice = options.workoutDestination(
    step("Probability", { difficulty: "hard" }),
    token,
    2,
  );
  assert.equal(hardPractice.params.difficulty, "hard");
  assert.equal(hardPractice.params.numberOfQuestions, 2);
  const market = options.workoutDestination(
    step("Market Making", {
      spreadType: "5",
      scenarioCategory: "fact",
      preferUnplayed: false,
    }),
    token,
    1,
  );
  assert.equal(market.params.spreadType, "5");
  assert.equal(market.params.category, "fact");
  assert.equal(market.params.preferUnplayed, false);
});
test("Zetamac really uses saved operation and operand-size options and computes correct answers", () => {
  for (const multSize of ["1x1", "1x2", "2x2"])
    for (const operator of [
      "addition",
      "subtraction",
      "multiplication",
      "division",
    ])
      for (let i = 0; i < 20; i++) {
        const q = gen.generateZetamacQuestion({
          operations: [operator],
          multSize,
        });
        assert.equal(q.metadata.operator, operator);
        assert.equal(q.difficulty, 1);
        const [a, b] = q.statement.match(/\d+/g).map(Number);
        assert.equal(
          q.answer,
          operator === "addition"
            ? a + b
            : operator === "subtraction"
              ? a - b
              : operator === "multiplication"
                ? a * b
                : a / b,
        );
        if (operator === "multiplication") {
          assert.ok(a >= (multSize === "2x2" ? 10 : 2));
          assert.ok(a <= (multSize === "2x2" ? 99 : 12));
          assert.ok(b >= (multSize === "1x1" ? 2 : 10));
          assert.ok(b <= (multSize === "1x1" ? 12 : 99));
        }
      }
});
test("invalid empty operations/methods and invalid difficulties cannot be saved or launched", () => {
  for (const s of [
    step("Mental Math", { mode: "easy", operations: [] }),
    step("Mental Math", { mode: "cours", methodIds: [] }),
    step("Mental Math", { mode: "cours", methodIds: ["missing"] }),
    step("Probability", { difficulty: "extreme" }),
    step("Zetamac", { operations: [] }),
  ]) {
    assert.equal(options.validStepSettings(s), false);
    assert.throws(() => options.workoutDestination(s, token, 1));
  }
});
test("settings persist in JSON; edits preserve a started day snapshot and apply to the next scheduled day", () => {
  const now = new Date(2026, 11, 22, 12),
    tomorrow = new Date(2026, 11, 23, 12);
  const initial = {
    id: "w",
    name: "Configured",
    enabled: true,
    days: [0, 1, 2, 3, 4, 5, 6],
    steps: [step("Mental Math", { mode: "hard" })],
  };
  let state = model.changeWorkout(model.emptyState(now), "w", initial, now);
  state = model.applyCompletion(
    state,
    { ...token, day: model.dayKey(now) },
    1,
    now,
  );
  const updated = {
    ...initial,
    steps: [
      step("Mental Math", {
        mode: "easy",
        operations: ["division"],
        multSize: "1x1",
      }),
    ],
  };
  state = model.changeWorkout(state, "w", updated, now);
  state = JSON.parse(JSON.stringify(state));
  assert.equal(
    state.history[model.dayKey(now)].w.workout.steps[0].settings.mode,
    "hard",
  );
  state = model.materialize(state, tomorrow);
  assert.deepEqual(
    state.history[model.dayKey(tomorrow)].w.workout.steps[0].settings,
    updated.steps[0].settings,
  );
});
