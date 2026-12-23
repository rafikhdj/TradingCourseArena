const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  loadSource,
  renderScreen,
  native,
  host,
  React,
} = require("./helpers/workout-fixture.cjs");
const token = {
  userId: "alice",
  workoutId: "w",
  stepId: "p",
  day: "2026-12-22",
  attemptId: "a",
};
async function harness(difficulty, empty = false, {topic='probability',count=3} = {}) {
  const queries = [],
    launches = [];
  const Button = ({ title, onPress, disabled }) =>
    React.createElement(
      "TouchableOpacity",
      { onPress, disabled },
      React.createElement("Text", {}, title),
    );
  const { PracticeSetupScreen } = loadSource(
    "screens/practice/PracticeSetupScreen.tsx",
    {
      "react-native": { ...native, Alert: { alert() {} } },
      "react-native-safe-area-context": { SafeAreaView: host("SafeAreaView") },
      "@react-navigation/native": {
        useNavigation: () => ({
          navigate: (...args) => launches.push(args),
          replace: (...args) => launches.push(args),
          goBack() {},
          isFocused: () => true,
        }),
        useRoute: () => ({
          params: {
            topic,
            difficulty,
            numberOfQuestions: count,
            workout: token,
          },
        }),
      },
      "../../components/Button": { Button },
      "../../components/Card": { Card: host("View") },
      "../../components/Typography": { Typography: host("Text") },
      "../../hooks/useQuestions": {
        useQuestions: (params) => {
          queries.push(params);
          return {
            isFetching: false,
            refetch: async () => ({
              data: empty ? [] : [{ id: "hard-problem", difficulty: 5 }],
              error: null,
            }),
          };
        },
      },
    },
  );
  return { ...(await renderScreen(PracticeSetupScreen)), queries, launches };
}
test("practice launch fetches the configured difficulty and carries the workout token through to the quiz", async () => {
  const h = await harness("hard");
  try {
    assert.ok(h.queries.every((q) => q.difficulty === "hard"));
    await h.press("Start Practice");
    assert.equal(h.launches[0][0], "Quiz");
    assert.equal(h.launches[0][1].config.difficulty, "hard");
    assert.equal(h.launches[0][1].config.numberOfQuestions, 3);
    assert.equal(h.launches[0][1].workout, token);
  } finally {
    await h.cleanup();
  }
});
test('workout question counts are used by both probability and brainteaser queries and quiz configs',async()=>{
  for(const [topic,count] of [['probability',7],['brainteaser',13]]){
    const h=await harness('all',false,{topic,count});
    try{
      assert.ok(h.queries.every(q=>q.topic===topic&&q.limit===count));
      await h.press('Start Practice');
      assert.equal(h.launches[0][1].config.topic,topic);
      assert.equal(h.launches[0][1].config.numberOfQuestions,count);
    }finally{await h.cleanup();}
  }
});
test("all/legacy difficulties remain unfiltered; an empty selected level reports an error instead of silently changing level", async () => {
  for (const value of ["all", undefined]) {
    const h = await harness(value);
    try {
      assert.ok(h.queries.every((q) => q.difficulty === undefined));
      await h.press("Start Practice");
      assert.equal(h.launches[0][1].config.difficulty, "all");
    } finally {
      await h.cleanup();
    }
  }
  const empty = await harness("hard", true);
  try {
    await empty.press("Start Practice");
    assert.equal(empty.launches.length, 0);
    assert.ok(empty.text().includes("selected difficulty"));
  } finally {
    await empty.cleanup();
  }
});
