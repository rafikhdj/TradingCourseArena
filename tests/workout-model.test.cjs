const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const ts = require('typescript');
const api = {};
const source = fs.readFileSync(require.resolve('../src/services/workoutModel.ts'),'utf8');
const code = ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
new Function('exports',code)(api);

const d=(n,h=12)=>new Date(2026,11,n,h);
const plan={id:'w',name:'Practice',days:[1,2,3,4,5],enabled:true,steps:[
  {id:'p',category:'Probability',target:3},
  {id:'z',category:'Zetamac',target:1,seconds:60},
]};
const initial=()=>api.changeWorkout(api.emptyState(d(7)),plan.id,plan,d(7));
const token=(stepId,attemptId,day='2026-12-07')=>({userId:'alice',workoutId:'w',stepId,attemptId,day});
const row=(s,key='2026-12-07')=>s.history[key].w;

test('enforces exercise order and credits real counts once per attempt',()=>{
  let s=initial();
  assert.equal(api.applyCompletion(s,token('z','a'),1,d(7)),s);
  s=api.applyCompletion(s,token('p','b'),2,d(7));
  assert.equal(row(s).counts.p,2);
  assert.equal(api.applyCompletion(s,token('p','b'),2,d(7)),s);
  s=api.applyCompletion(s,token('p','c'),2,d(7));
  assert.equal(row(s).counts.p,3);
  assert.equal(api.nextStep(row(s)).id,'z');
  s=api.applyCompletion(s,token('z','d'),1,d(7));
  assert.ok(api.isDone(row(s)));
  assert.equal(row(s).completedAt,d(7).toISOString());
});

test('local midnight gives a clean schedule and date-bound results',()=>{
  let s=api.materialize(initial(),d(8,0));
  s=api.applyCompletion(s,token('p','old'),3,d(8,0));
  assert.equal(row(s).counts.p,3);
  assert.deepEqual(row(s,'2026-12-08').counts,{});
});

test('missed days are counted before editing/deletion and rest days excluded',()=>{
  const s=api.changeWorkout(initial(),plan.id,null,d(13));
  assert.deepEqual(api.realization(s,api.weekToDate(d(13))),{done:0,total:5});
  assert.equal(api.materialize(s,d(14)).history['2026-12-14'].w,undefined);
});

test('edits do not change targets in a started workout but apply on the next day',()=>{
  let s=api.applyCompletion(initial(),token('p','a'),1,d(7));
  s=api.changeWorkout(s,plan.id,{...plan,steps:[plan.steps[1]]},d(7));
  assert.equal(api.nextStep(row(s)).id,'p');
  s=api.materialize(s,d(8));
  assert.equal(api.nextStep(row(s,'2026-12-08')).id,'z');
});

test('disabling an unstarted workout drops it from today without erasing prior history',()=>{
  const s=api.changeWorkout(initial(),plan.id,{...plan,enabled:false},d(8));
  assert.ok(row(s));
  assert.equal(s.history['2026-12-08'].w,undefined);
});

test('legacy custom workouts survive migration without falsely counting manual checks',()=>{
  const s=api.migrateLegacy({workouts:[{...plan,targets:{Zetamac:2}}],progress:{'2026-12-07:w:Zetamac':2}},d(7));
  assert.equal(s.workouts[0].steps[0].seconds,120);
  assert.deepEqual(row(s).counts,{});
});
