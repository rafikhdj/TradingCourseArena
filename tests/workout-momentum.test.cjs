const {test}=require('node:test');
const assert=require('node:assert/strict');
const {loadSource}=require('./helpers/workout-fixture.cjs');
const api=loadSource('services/workoutModel.ts');
const date=(day,hour=12)=>new Date(2026,11,day,hour);
const plan={id:'w',name:'Practice',days:[1,2,3,4,5],enabled:true,steps:[{id:'p',category:'Probability',target:2}]};
const start=()=>api.changeWorkout(api.emptyState(date(7)),'w',plan,date(7));
const token=(day,id='done',workoutId='w')=>({userId:'alice',workoutId,stepId:'p',day:api.dayKey(date(day)),attemptId:id});
const finish=(state,day,id='done',workoutId='w')=>api.applyCompletion(api.materialize(state,date(day)),token(day,id,workoutId),2,date(day));

test('one finished workout validates a day once, while multiple workouts count separately',()=>{
 let state=api.changeWorkout(start(),'second',{...plan,id:'second'},date(7));
 state=finish(state,7);
 state=finish(state,7,'other','second');
 const stats=api.workoutStats(JSON.parse(JSON.stringify(state)),date(7));
 assert.equal(stats.completedDays,1);
 assert.equal(stats.completedWorkouts,2);
 assert.equal(stats.currentStreak,1);
 assert.equal(stats.completedThisWeek,1);
 assert.equal(stats.days.at(-1).completed,2);
 assert.equal(api.applyCompletion(state,token(7),2,date(7)),state);
});

test('partial exercises and empty plans never count as completed training days',()=>{
 let state=api.applyCompletion(start(),token(7,'partial'),1,date(7));
 const stats=api.workoutStats(state,date(7));
 assert.equal(stats.completedDays,0);
 assert.equal(stats.days.at(-1).status,'partial');
 const empty={workout:{...plan,steps:[]},counts:{},attempts:[]};
 assert.equal(api.isDone(empty),false);
 assert.equal(api.encouragementFor(empty,'2026-12-07'),undefined);
 assert.equal(api.encouragementFor(state.history['2026-12-07'].w,'2026-12-07'),undefined);
});

test('scheduled rest days preserve the streak without adding training days',()=>{
 let state=start();
 for(let day=7;day<=11;day++)state=finish(state,day);
 const sunday=api.workoutStats(state,date(13));
 assert.equal(sunday.currentStreak,5);
 assert.equal(sunday.completedDays,5);
 assert.equal(sunday.days.at(-1).status,'rest');
 const monday=api.workoutStats(finish(state,14),date(14));
 assert.equal(monday.currentStreak,6);
 assert.equal(monday.bestStreak,6);
 assert.equal(monday.completedThisWeek,1);
});

test('today remains open until local midnight, then a missed training day resets the streak',()=>{
 let state=finish(finish(start(),7),8);
 assert.equal(api.workoutStats(state,date(9,23)).currentStreak,2);
 const next=api.workoutStats(state,date(10,0));
 assert.equal(next.currentStreak,0);
 assert.equal(next.bestStreak,2);
 assert.equal(next.days.at(-2).status,'missed');
 state=finish(state,10);
 assert.equal(api.workoutStats(state,date(10)).currentStreak,1);
 assert.equal(api.workoutStats(state,date(10)).bestStreak,2);
});

test('an unfinished partial day breaks the streak and unknown history cannot join it',()=>{
 let state=finish(start(),7);
 state=api.applyCompletion(api.materialize(state,date(8)),token(8,'partial'),1,date(8));
 assert.equal(api.workoutStats(state,date(9)).currentStreak,0);
 state=finish(state,9);
 delete state.history['2026-12-08'];
 const stats=api.workoutStats(state,date(9));
 assert.equal(stats.currentStreak,1);
 assert.equal(stats.days.at(-2).status,'untracked');
});

test('finishing after midnight credits the launched day and keeps a stable saved encouragement',()=>{
 let state=api.materialize(start(),date(8,0));
 state=api.applyCompletion(state,token(7),2,date(8,0));
 const entry=state.history['2026-12-07'].w;
 assert.equal(entry.completedAt,date(8,0).toISOString());
 assert.equal(entry.completionAttemptId,'done');
 const quote=api.encouragementFor(entry,'2026-12-07');
 assert.ok(quote);
 assert.equal(api.encouragementFor(JSON.parse(JSON.stringify(entry)),'2026-12-07'),quote);
 assert.equal(api.applyCompletion(state,token(7),2,date(8)),state);
 const next=finish(state,8,'next');
 assert.notEqual(api.encouragementFor(next.history['2026-12-08'].w,'2026-12-08'),quote);
 assert.equal(api.workoutStats(state,date(8,0)).completedDays,1);
 assert.equal(api.workoutStats(state,date(8,0)).days.at(-1).status,'pending');
 const legacy={...entry};delete legacy.encouragementIndex;delete legacy.completionAttemptId;
 assert.equal(api.encouragementFor(legacy,'2026-12-07'),api.encouragementFor(JSON.parse(JSON.stringify(legacy)),'2026-12-07'));
});

test('calendar advances across a daylight-saving boundary using local calendar dates',()=>{
 const before=new Date(2026,9,23,12),after=new Date(2026,9,26,12);
 let state=api.changeWorkout(api.emptyState(before),'w',plan,before);
 const key=api.dayKey(before);
 state=api.applyCompletion(state,{...token(7),day:key},2,before);
 const stats=api.workoutStats(state,after);
 assert.equal(stats.currentStreak,1);
 assert.equal(stats.days.length,14);
 assert.deepEqual(stats.days.slice(-4).map(d=>d.day),['2026-10-23','2026-10-24','2026-10-25','2026-10-26']);
 assert.deepEqual(stats.days.slice(-4).map(d=>d.status),['completed','rest','rest','pending']);
});
