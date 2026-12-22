const {test}=require('node:test');
const assert=require('node:assert/strict');
const {loadSource,renderScreen,native,React,act}=require('./helpers/workout-fixture.cjs');

async function harness(){
 const disk=new Map();let fail=false;
 const mocks={
  'react-native':native,
  '@react-navigation/native':{useFocusEffect:callback=>React.useEffect(callback,[callback])},
  '@react-native-async-storage/async-storage':{
   getItem:async key=>disk.get(key)??null,
   setItem:async(key,value)=>{if(fail)throw Error('Disk unavailable');disk.set(key,value);},
  },
 };
 const cache=new Map(),api=loadSource('services/workouts.ts',mocks,cache);
 const plan={id:'w',name:'Interview practice',days:[0,1,2,3,4,5,6],enabled:true,steps:[{id:'p',category:'Probability',target:2},{id:'z',category:'Zetamac',target:1,seconds:60}]};
 await api.updateWorkouts('alice',state=>api.changeWorkout(state,'w',plan));
 const {WorkoutCompletion}=loadSource('screens/practice/WorkoutCompletion.tsx',mocks,cache);
 const token=(stepId,attemptId)=>({userId:'alice',workoutId:'w',stepId,attemptId,day:api.dayKey()});
 let backs=0;
 return {api,disk,mocks,cache,token,fail:value=>fail=value,backs:()=>backs,
  show:async(t,count=1)=>renderScreen(()=>React.createElement(React.StrictMode,null,React.createElement(WorkoutCompletion,{token:t,count,onBack:()=>backs++}))),
 };
}

test('only finishing the whole workout shows motivation; retries and reopening preserve the saved quote',async()=>{
 const h=await harness();
 let screen=await h.show(h.token('p','first'));
 try{
  assert.ok(!screen.text().includes('WORKOUT COMPLETE'));
  await screen.press('Back to workout');assert.equal(h.backs(),1);
 }finally{await screen.cleanup();}
 screen=await h.show(h.token('p','second'));
 try{assert.ok(!screen.text().includes('WORKOUT COMPLETE'));}finally{await screen.cleanup();}
 const final=h.token('z','final');
 screen=await h.show(final);
 let quote;
 try{
  assert.ok(screen.text().includes('WORKOUT COMPLETE'));
  const saved=JSON.parse(h.disk.get('workouts-v2:alice'));
  const row=saved.history[final.day].w;
  assert.equal(row.attempts.length,3); // Strict Mode effect replay cannot double-credit.
  quote=h.api.encouragementFor(row,final.day);
  assert.ok(screen.text().includes(quote));
 }finally{await screen.cleanup();}
 screen=await h.show(final);
 try{assert.ok(screen.text().includes(quote));}finally{await screen.cleanup();}
 screen=await h.show(h.token('p','first'));
 try{assert.ok(!screen.text().includes('WORKOUT COMPLETE'));}finally{await screen.cleanup();}
});

test('a failed completion never congratulates or unlocks navigation until a successful retry',async()=>{
 const h=await harness();
 await h.api.recordWorkoutCompletion(h.token('p','first'),2);
 h.fail(true);
 const screen=await h.show(h.token('z','final'));
 try{
  assert.ok(screen.text().includes('Unable to save workout progress.'));
  assert.ok(!screen.text().includes('WORKOUT COMPLETE'));
  assert.equal(screen.find('Back to workout').props.disabled,true);
  h.fail(false);
  await screen.press('Retry saving progress');
  assert.ok(screen.text().includes('WORKOUT COMPLETE'));
  await screen.press('Back to workout');assert.equal(h.backs(),1);
  const saved=JSON.parse(h.disk.get('workouts-v2:alice'));
  assert.deepEqual(saved.history[h.api.dayKey()].w.attempts,['first','final']);
 }finally{await screen.cleanup();}
});

test('no submitted answers record no progress and show no encouragement',async()=>{
 const h=await harness(),before=h.disk.get('workouts-v2:alice');
 const screen=await h.show(h.token('p','empty'),0);
 try{
  assert.ok(screen.text().includes('No answers submitted.'));
  assert.ok(!screen.text().includes('WORKOUT COMPLETE'));
  assert.equal(h.disk.get('workouts-v2:alice'),before);
  await screen.press('Back to workout');
 }finally{await screen.cleanup();}
});

test('Training overview refreshes from workout completions and never leaks stats between accounts',async()=>{
 const h=await harness();
 const {WorkoutOverviewCard}=loadSource('components/WorkoutOverviewCard.tsx',h.mocks,h.cache);
 let changeUser;
 const screen=await renderScreen(()=>{
  const [user,setUser]=React.useState('alice');changeUser=setUser;
  return React.createElement(WorkoutOverviewCard,{userId:user,onPress:()=>{}});
 });
 try{
  assert.ok(screen.text().includes('0/1 workouts finished today'));
  await act(async()=>{
   await h.api.recordWorkoutCompletion(h.token('p','first'),2);
   await h.api.recordWorkoutCompletion(h.token('z','final'),1);
  });
  assert.ok(screen.text().includes('1/1 workouts finished today'));
  assert.ok(screen.text().includes('1day streak'));
  await act(async()=>changeUser('bob'));
  assert.ok(!screen.text().includes('1/1 workouts finished today'));
  assert.ok(screen.text().includes('0day streak'));
  await act(async()=>changeUser(undefined));
  assert.ok(!screen.text().includes('day streak'));
 }finally{await screen.cleanup();}
});
