const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  loadSource,
  renderScreen,
  native,
  host,
  React,
  act,
} = require("./helpers/workout-fixture.cjs");
async function harness(disk = new Map()) {
  const launches = [];
  const mocks = {
    "react-native": native,
    "react-native-safe-area-context": { SafeAreaView: host("SafeAreaView") },
    "@react-navigation/native": {
      useNavigation: () => ({
        navigate: (...args) => launches.push(args),
        goBack() {},
      }),
      useFocusEffect: (callback) => React.useEffect(callback, [callback]),
    },
    "../../hooks/useAuth": { useAuth: () => ({ user: { id: "alice" } }) },
    "./WorkoutNotificationSettings": {
      WorkoutNotificationSettings: () => null,
    },
    "@react-native-async-storage/async-storage": {
      getItem: async (key) => disk.get(key) ?? null,
      setItem: async (key, value) => {
        disk.set(key, value);
      },
    },
  };
  const cache = new Map();
  const { WorkoutScreen } = loadSource(
    "screens/training/WorkoutScreen.tsx",
    mocks,
    cache,
  );
  const api = loadSource("services/workouts.ts", mocks, cache);
  const h = await renderScreen(WorkoutScreen);
  return {
    ...h,
    api,
    disk,
    launches,
    record: async (count = 1) => {
      const token = launches.at(-1)[1].workout;
      await act(async () => api.recordWorkoutCompletion(token, count));
    },
  };
}
test('probability and brainteaser counts can be chosen, edited independently and resumed with only the remaining questions',async()=>{
 let h=await harness();
 try{
  await h.press('Create workout');
  await h.input('Workout name','Question counts');
  await h.press('Add Probability');
  await h.press('Probability 5 questions 1');
  await h.press('Add Brainteasers');
  await h.press('Brainteasers 10 questions 2');
  await h.press('Save workout');
  await h.press('Edit');
  assert.ok(h.find('Probability 5 questions 1').props.accessibilityState.selected);
  assert.ok(h.find('Brainteasers 10 questions 2').props.accessibilityState.selected);
  await h.input('Probability number of questions 1','3');
  await h.input('Brainteasers number of questions 2','7');
  await h.press('Save workout');
  const disk=h.disk;
  await h.cleanup();h=await harness(disk);
  await h.press('Edit');
  const fields=h.view.root.findAllByType('TextInput');
  assert.equal(fields.find(n=>n.props.accessibilityLabel==='Probability number of questions 1').props.value,'3');
  assert.equal(fields.find(n=>n.props.accessibilityLabel==='Brainteasers number of questions 2').props.value,'7');
  await h.press('Back to workouts');
  await h.press('Start workout');
  await h.press('Start exercise');
  assert.equal(h.launches.at(-1)[1].topic,'probability');
  assert.equal(h.launches.at(-1)[1].numberOfQuestions,3);
  await h.record(1);
  await h.press('Start exercise');
  assert.equal(h.launches.at(-1)[1].numberOfQuestions,2);
  await h.record(2);
  await h.press('Start exercise');
  assert.equal(h.launches.at(-1)[1].topic,'brainteaser');
  assert.equal(h.launches.at(-1)[1].numberOfQuestions,7);
 }finally{await h.cleanup();}
});
test('workout days, streak and calendar are visible on the main dashboard and update after a complete routine',async()=>{
 const h=await harness();
 try{
  assert.ok(h.text().includes('Your momentum'));
  assert.ok(h.text().includes('Last 14 days'));
  await h.press('Create workout');
  await h.input('Workout name','Daily math');
  await h.press('Add Mental Math');
  await h.press('Save workout');
  await h.press("Continue today's training →");
  await h.press('Start exercise');
  await h.record();
  assert.ok(h.text().includes('WORKOUT COMPLETE'));
  const state=JSON.parse(h.disk.get('workouts-v2:alice'));
  const today=h.api.dayKey(),entry=Object.values(state.history[today])[0];
  const quote=h.api.encouragementFor(entry,today);
  assert.ok(h.text().includes(quote));
  await h.press('Back to workouts');
  const labels=h.view.root.findAllByType('View').map(n=>n.props.accessibilityLabel);
  assert.ok(labels.includes('Training days: 1 days'));
  assert.ok(labels.includes('Current streak: 1 days'));
  assert.ok(labels.includes('Workouts finished: 1 total'));
  assert.ok(labels.includes(`${today}: Completed, 1 of 1 workouts completed`));
  await h.press('View completed workout');
  assert.ok(h.text().includes(quote));
 }finally{await h.cleanup();}
});
test("creator exposes Mental Math difficulty and nested options, persists them, edits them and launches the chosen settings", async () => {
  let h = await harness();
  try {
    await h.press("Create workout");
    await h.input("Workout name", "Configured math");
    await h.press("Add Mental Math");
    await h.press("Mental Math Mode Hard 1");
    await h.input("Mental Math seconds 1", "90");
    await h.press("Save workout");
    assert.ok(h.text().includes("Hard · advanced mixed calculations"));
    await h.press("Edit");
    assert.ok(
      h.find("Mental Math Mode Hard 1").props.accessibilityState.selected,
    );
    await h.press("Mental Math Mode Easy 1");
    for (const name of ["Addition", "Subtraction", "Division"])
      await h.press("Mental Math operation " + name + " 1");
    await h.press("Mental Math operation Multiplication 1");
    assert.ok(
      h.find("Mental Math operation Multiplication 1").props.accessibilityState
        .selected,
    );
    await h.press("Mental Math Multiplication size 2×2 1");
    await h.press("Save workout");
    const saved = JSON.parse(h.disk.get("workouts-v2:alice")).workouts[0];
    assert.equal(saved.steps[0].seconds, 90);
    assert.equal(saved.steps[0].settings.mode, "easy");
    assert.deepEqual(saved.steps[0].settings.operations, ["multiplication"]);
    const disk = h.disk;
    await h.cleanup();
    h = await harness(disk);
    await h.press("Edit");
    assert.ok(
      h.find("Mental Math Multiplication size 2×2 1").props.accessibilityState
        .selected,
    );
    await h.press("Back to workouts");
    await h.press("Start workout");
    await h.press("Start exercise");
    const [route, params] = h.launches[0];
    assert.equal(route, "MentalMathQuiz");
    assert.equal(params.mode, "easy");
    assert.equal(params.durationSeconds, 90);
    assert.equal(params.multSize, "2x2");
    assert.deepEqual(params.operations, ["multiplication"]);
    assert.equal(params.workout.userId, "alice");
  } finally {
    await h.cleanup();
  }
});
test("course methods stay attached to their own step after reordering and each exercise launches independently", async () => {
  const h = await harness();
  try {
    await h.press("Create workout");
    await h.input("Workout name", "Two math blocks");
    await h.press("Add Mental Math");
    await h.press("Mental Math Mode Hard 1");
    await h.press("Add Mental Math");
    await h.press("Mental Math Mode Course 2");
    for (const id of ["M1", "M2", "M3", "M4", "M5"])
      await h.press("Mental Math method " + id + " 2");
    await h.press("Mental Math method M6 2");
    assert.ok(
      h.find("Mental Math method M6 2").props.accessibilityState.selected,
    );
    await h.press("Move up", 1);
    assert.ok(
      h.find("Mental Math Mode Course 1").props.accessibilityState.selected,
    );
    assert.ok(
      h.find("Mental Math Mode Hard 2").props.accessibilityState.selected,
    );
    await h.press("Save workout");
    await h.press("Start workout");
    await h.press("Start exercise");
    assert.equal(h.launches[0][1].mode, "cours");
    assert.deepEqual(h.launches[0][1].methodIds, ["M6"]);
    await h.record();
    await h.press("Start exercise");
    assert.equal(h.launches[1][1].mode, "hard");
    assert.equal(h.launches[1][1].operations, undefined);
  } finally {
    await h.cleanup();
  }
});
test("quiz difficulties, market spread/type and Zetamac options persist and are passed to their launch screens", async () => {
  const h = await harness();
  try {
    await h.press("Create workout");
    await h.input("Workout name", "Interview options");
    await h.press("Add Probability");
    await h.press("Probability Difficulty Medium 1");
    await h.press("Add Brainteasers");
    await h.press("Brainteasers Difficulty Hard 2");
    await h.press("Add Derivatives");
    await h.press("Derivatives Difficulty Easy 3");
    await h.press("Add Market Making");
    await h.press("Market Making Maximum spread 5% 4");
    await h.press("Market Making Scenario type Fact 4");
    await act(async () =>
      h.view.root.findByType("Switch").props.onValueChange(false),
    );
    await h.press("Add Zetamac");
    for (const name of ["Subtraction", "Multiplication", "Division"])
      await h.press("Zetamac operation " + name + " 5");
    await h.press("Save workout");
    await h.press("Start workout");
    for (const [topic, difficulty] of [
      ["probability", "medium"],
      ["brainteaser", "hard"],
      ["derivatives", "easy"],
    ]) {
      await h.press("Start exercise");
      assert.equal(h.launches.at(-1)[0], "PracticeSetup");
      assert.equal(h.launches.at(-1)[1].topic, topic);
      assert.equal(h.launches.at(-1)[1].difficulty, difficulty);
      await h.record();
    }
    await h.press("Start exercise");
    const market = h.launches.at(-1);
    assert.equal(market[0], "MarketMakingSetup");
    assert.equal(market[1].spreadType, "5");
    assert.equal(market[1].category, "fact");
    assert.equal(market[1].preferUnplayed, false);
    await h.record();
    await h.press("Start exercise");
    assert.equal(h.launches.at(-1)[1].mode, "zetamac");
    assert.deepEqual(h.launches.at(-1)[1].operations, ["addition"]);
  } finally {
    await h.cleanup();
  }
});
