import {useEffect} from 'react';
import {AppState} from 'react-native';
import {useAuth} from '../hooks/useAuth';
import {dayKey,realization,subscribeWorkouts,updateWorkouts} from '../services/workouts';
import {clearWorkoutNotifications,syncWorkoutNotifications,workoutNotificationsSupported} from '../services/workoutNotifications';

export function WorkoutReminderLifecycle() {
  const {user,loading}=useAuth();
  const userId=user?.id;
  useEffect(()=>{
    if(loading||!workoutNotificationsSupported)return;
    const warn=()=>console.warn('Workout reminders could not be refreshed.');
    if(!userId){void clearWorkoutNotifications().catch(warn);return;}
    let current=true;
    let lastDay=dayKey();
    const refresh=async()=>{
      lastDay=dayKey();
      const state=await updateWorkouts(userId);
      if(!current)return;
      const today=realization(state,[dayKey()]);
      await syncWorkoutNotifications({userId,workouts:state.workouts,incompleteToday:today.done<today.total});
    };
    const sync=()=>{void refresh().catch(warn);};
    sync();
    const unsub=subscribeWorkouts(userId,sync);
    const sub=AppState.addEventListener('change',value=>{if(value==='active')sync();});
    const clock=setInterval(()=>{if(lastDay!==dayKey())sync();},15000);
    return ()=>{current=false;unsub();sub.remove();clearInterval(clock);};
  },[userId,loading]);
  return null;
}
