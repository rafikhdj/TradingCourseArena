export const categories = ['Mental Math','Zetamac','Probability','Brainteasers','Derivatives','Market Making'] as const;
export type Category = typeof categories[number];
export type StepSettings = {
  mode?:'easy'|'hard'|'cours';
  operations?:('addition'|'subtraction'|'multiplication'|'division')[];
  multSize?:'classic'|'1x1'|'1x2'|'2x2';
  methodIds?:string[];
  difficulty?:'all'|'easy'|'medium'|'hard';
  spreadType?:'predefined'|'5'|'10'|'20';
  scenarioCategory?:'all'|'fact'|'guesstimate';
  preferUnplayed?:boolean;
};
export type Step = {id:string; category:Category; target:number; seconds?:number;settings?:StepSettings};
export type Workout = {id:string; name:string; days:number[]; enabled:boolean; steps:Step[]};
export type WorkoutLaunch = {userId:string;workoutId:string;stepId:string;day:string;attemptId:string};
export type Entry = {workout:Workout; counts:Record<string,number>; attempts:string[]; completedAt?:string};
export type WorkoutState = {workouts:Workout[]; history:Record<string, Record<string,Entry>>; cursor:string};
export const dayKey = (date = new Date()) => [date.getFullYear(),date.getMonth()+1,date.getDate()].map(x=>String(x).padStart(2,'0')).join('-');
const dateFromKey = (key:string) => {const [y,m,d]=key.split('-').map(Number);return new Date(y,m-1,d,12);};
export const units = (c:Category) => c==='Market Making'?'games':timed(c)?'sessions':'questions';
export const timed = (c:Category) => c==='Mental Math'||c==='Zetamac';
export const uniqueId = () => Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12);
const entryFor = (workout:Workout):Entry => ({workout,counts:{},attempts:[]});
export const isDone = (entry:Entry) => entry.workout.steps.every(s=>(entry.counts[s.id]??0)>=s.target);
export const nextStep = (entry:Entry) => entry.workout.steps.find(s=>(entry.counts[s.id]??0)<s.target);
export const emptyState = (now=new Date()):WorkoutState => ({workouts:[],history:{},cursor:dayKey(now)});

export function materialize(state:WorkoutState,now=new Date()):WorkoutState {
  const today=dayKey(now);
  if(state.cursor>=today) return state;
  const history={...state.history};
  const day=dateFromKey(state.cursor);
  // Advance in local calendar days, including DST and days the app wasn't opened.
  day.setDate(day.getDate()+1);
  while(dayKey(day)<=today) {
    const key=dayKey(day);
    history[key]??=Object.fromEntries(state.workouts.filter(w=>w.enabled&&w.days.includes(day.getDay())).map(w=>[w.id,entryFor(w)]));
    day.setDate(day.getDate()+1);
  }
  return {...state,history,cursor:today};
}

export function changeWorkout(state:WorkoutState,id:string,workout:Workout|null,now=new Date()):WorkoutState {
  const next=materialize(state,now);
  const day=dayKey(now);
  const rows={...next.history[day]};
  // Keep the plan used by a started workout, including after edits/deletion.
  if(!rows[id]?.attempts.length) {
    if(workout?.enabled&&workout.days.includes(now.getDay())) rows[id]=entryFor(workout);
    else delete rows[id];
  }
  const i=next.workouts.findIndex(w=>w.id===id);
  const workouts=[...next.workouts];
  if(i<0&&workout) workouts.push(workout);
  else if(i>=0&&workout) workouts[i]=workout;
  else if(i>=0) workouts.splice(i,1);
  return {...next,workouts,history:{...next.history,[day]:rows}};
}

export function applyCompletion(state:WorkoutState,token:WorkoutLaunch,count:number,now=new Date()):WorkoutState {
  if(!Number.isInteger(count)||count<=0) return state;
  const row=state.history[token.day]?.[token.workoutId];
  if(!row||row.attempts.includes(token.attemptId)) return state;
  const step=nextStep(row);
  if(!step||step.id!==token.stepId) return state;
  const updated:Entry={...row,counts:{...row.counts,[step.id]:Math.min(step.target,(row.counts[step.id]??0)+count)},attempts:[...row.attempts,token.attemptId]};
  if(isDone(updated)) updated.completedAt=now.toISOString();
  return {...state,history:{...state.history,[token.day]:{...state.history[token.day],[token.workoutId]:updated}}};
}

export function weekToDate(now=new Date()) {
  const days:string[]=[];
  const nowKey=dayKey(now);
  const d=dateFromKey(nowKey);
  d.setDate(d.getDate()-((d.getDay()+6)%7));
  while(dayKey(d)<=nowKey) {days.push(dayKey(d));d.setDate(d.getDate()+1);}
  return days;
}
export function realization(state:WorkoutState,days:string[]) {
  const entries=days.flatMap(day=>Object.values(state.history[day]??{}));
  return {done:entries.filter(isDone).length,total:entries.length};
}

type Legacy = {workouts:{id:string;name:string;days:number[];targets:Partial<Record<Category,number>>}[];progress:Record<string,number>};
export function migrateLegacy(legacy:Legacy,now=new Date()):WorkoutState {
  let state=emptyState(now);
  for(const w of legacy.workouts) {
    const steps=categories.flatMap(category=>{
      const target=w.targets[category];
      return target&&target>0?[{id:category,category,target,seconds:timed(category)?120:undefined}]:[];
    });
    if(!steps.length) continue;
    const workout={id:w.id,name:w.name,days:w.days,enabled:true,steps};
    state=changeWorkout(state,w.id,workout,now);
    // Previous manual counters are not evidence of automatic completion.
  }
  return state;
}
