import React,{useCallback,useState} from 'react';
import {AppState,StyleSheet,Text,TouchableOpacity,View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {colors} from '../theme/colors';
import {dayKey,isDone,subscribeWorkouts,updateWorkouts,workoutStats,type WorkoutState} from '../services/workouts';

export function WorkoutOverviewCard({userId,onPress}:{userId?:string;onPress:()=>void}){
 const [data,setData]=useState<{userId:string;state:WorkoutState}|null>(null);
 useFocusEffect(useCallback(()=>{
  if(!userId)return;
  let active=true;let date=dayKey();
  const refresh=()=>{date=dayKey();void updateWorkouts(userId).then(state=>{if(active)setData({userId,state});}).catch(()=>{if(active)setData(null);});};
  refresh();const unsubscribe=subscribeWorkouts(userId,refresh);
  const appState=AppState.addEventListener('change',value=>{if(value==='active')refresh();});
  const timer=setInterval(()=>{if(date!==dayKey())refresh();},60000);
  return ()=>{active=false;unsubscribe();appState.remove();clearInterval(timer);};
 },[userId]));
 const state=data?.userId===userId?data?.state:undefined;
 const stats=state?workoutStats(state):null;
 const rows=state?Object.values(state.history[dayKey()]??{}):[];
 const done=rows.filter(isDone).length;
 return <TouchableOpacity onPress={onPress} accessibilityRole="button" accessibilityLabel="Open Daily Workouts" style={s.card} activeOpacity={.8}>
  <View style={s.row}><Text style={s.eyebrow}>YOUR DAILY ROUTINE</Text><Text style={s.arrow}>↗</Text></View>
  <Text style={s.title}>Daily Workouts</Text>
  <Text style={s.caption}>{state?(rows.length?`${done}/${rows.length} workouts finished today`:'Plan your next training day'):'Your workouts, training days and streak in one place.'}</Text>
  {stats&&<View style={s.stats}>
   <View><Text style={s.number}>{stats.currentStreak}</Text><Text style={s.label}>day streak</Text></View>
   <View><Text style={s.number}>{stats.completedDays}</Text><Text style={s.label}>training days</Text></View>
   <View><Text style={s.number}>{stats.completedWorkouts}</Text><Text style={s.label}>workouts finished</Text></View>
  </View>}
  <Text style={s.cta}>{rows.some(row=>!isDone(row))?'Continue your routine →':'Open my workouts →'}</Text>
 </TouchableOpacity>;
}
const s=StyleSheet.create({card:{padding:22,borderRadius:22,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.primary+'65',gap:10,marginBottom:14},row:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},eyebrow:{fontSize:10,fontWeight:'800',letterSpacing:1.6,color:colors.primary},arrow:{fontSize:22,color:colors.primary},title:{fontSize:26,fontWeight:'800',color:colors.text},caption:{fontSize:13,lineHeight:20,color:colors.textSecondary},stats:{flexDirection:'row',justifyContent:'space-between',gap:10,paddingVertical:10},number:{fontSize:25,fontWeight:'800',color:colors.text},label:{fontSize:10,color:colors.textSecondary},cta:{fontSize:13,fontWeight:'800',color:colors.primary}});
