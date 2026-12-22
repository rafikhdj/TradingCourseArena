import AsyncStorage from '@react-native-async-storage/async-storage';
import {applyCompletion, emptyState, materialize, migrateLegacy, isDone,encouragementFor,workoutStats, WorkoutLaunch, WorkoutState} from './workoutModel';
export * from './workoutModel';

const queues=new Map<string,Promise<unknown>>();
const listeners=new Map<string,Set<()=>void>>();
export function subscribeWorkouts(userId:string,listener:()=>void) {
  const set=listeners.get(userId)??new Set();
  listeners.set(userId,set);
  set.add(listener);
  return ()=>{set.delete(listener);if(!set.size)listeners.delete(userId);};
}

export function updateWorkouts(userId:string,fn:(state:WorkoutState)=>WorkoutState=(state)=>state):Promise<WorkoutState> {
  const key='workouts-v2:'+userId;
  const operation=(queues.get(userId)??Promise.resolve()).catch(()=>undefined).then(async()=>{
    const raw=await AsyncStorage.getItem(key);
    const old=raw?null:await AsyncStorage.getItem('workouts-v1:'+userId);
    const now=new Date();
    const previous=raw?JSON.parse(raw) as WorkoutState:old?migrateLegacy(JSON.parse(old),now):emptyState(now);
    const ready=materialize(previous,now);
    const next=fn(ready);
    if((!raw&&!!old)||previous!==next) {
      await AsyncStorage.setItem(key,JSON.stringify(next));
      for(const listener of listeners.get(userId)??[]) listener();
    }
    return next;
  });
  queues.set(userId,operation);
  const clear=()=>{if(queues.get(userId)===operation)queues.delete(userId);};
  void operation.then(clear,clear);
  return operation;
}
export async function recordWorkoutCompletion(token:WorkoutLaunch,count:number) {
  const state=await updateWorkouts(token.userId,state=>applyCompletion(state,token,count));
  const row=state.history[token.day]?.[token.workoutId];
  const completed=!!row&&isDone(row)&&(row.completionAttemptId??row.attempts.at(-1))===token.attemptId;
  return {completed,workoutName:row?.workout.name,message:completed?encouragementFor(row,token.day):undefined,stats:workoutStats(state)};
}
