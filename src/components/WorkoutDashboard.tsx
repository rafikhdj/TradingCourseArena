import React from 'react';
import {StyleSheet,Text,TouchableOpacity,View} from 'react-native';
import {colors} from '../theme/colors';
import {dayKey,isDone,workoutStats,type WorkoutState} from '../services/workoutModel';

export function WorkoutDashboard({state,onStart}:{state:WorkoutState;onStart?:()=>void}){
 const stats=workoutStats(state),today=Object.values(state.history[dayKey()]??{});
 const completed=today.filter(isDone).length,total=today.length;
 const tiles=[{value:stats.currentStreak,label:'Current streak',suffix:'days'},{value:stats.bestStreak,label:'Best streak',suffix:'days'},
 {value:stats.completedDays,label:'Training days',suffix:'days'},{value:stats.completedWorkouts,label:'Workouts finished',suffix:'total'}];
 return <View style={s.root}>
  <View style={s.today}>
   <View style={s.row}><Text style={s.eyebrow}>TODAY'S FOCUS</Text><Text style={s.small}>{new Date().toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})}</Text></View>
   <Text style={s.headline}>{total&&completed===total?'Your routine is complete.':total?'One session closer to your goal.':'Make room for your next session.'}</Text>
   <Text style={s.small}>Today · {completed}/{total} workouts completed</Text>
   <View style={s.track} accessibilityLabel={`Today's workouts: ${completed} of ${total} completed`}><View style={[s.fill,{width:total?`${completed/total*100}%`:'0%'}]}/></View>
   {onStart&&<TouchableOpacity accessibilityRole="button" onPress={onStart} style={s.start}><Text style={s.startText}>Continue today's training →</Text></TouchableOpacity>}
  </View>
  <View style={s.row}><Text style={s.heading}>Your momentum</Text><Text style={s.small}>{stats.completedThisWeek} days this week</Text></View>
  <View style={s.grid}>{tiles.map(tile=><View key={tile.label} style={s.tile} accessibilityLabel={`${tile.label}: ${tile.value} ${tile.suffix}`}>
   <View style={s.numberRow}><Text style={s.number}>{tile.value}</Text><Text style={s.unit}>{tile.suffix}</Text></View><Text style={s.small}>{tile.label}</Text>
  </View>)}</View>
  <View style={s.calendar}>
   <View style={s.row}><Text style={s.heading}>Last 14 days</Text><Text style={s.small}>One finished workout = one training day</Text></View>
   <View style={s.week}>{stats.days.map(day=>{
    const success=day.status==='completed',partial=day.status==='partial';
    const label=day.status==='untracked'?'No history':day.status==='rest'?'Rest day':day.status==='missed'?'Missed':day.status==='pending'?'Not completed yet':partial?'In progress':'Completed';
    return <View key={day.day} style={s.day} accessibilityLabel={`${day.day}: ${label}, ${day.completed} of ${day.scheduled} workouts completed`}>
     <Text style={s.dayLabel}>{new Date(day.day+'T12:00:00').toLocaleDateString('en-GB',{weekday:'narrow'})}</Text>
     <View style={[s.dot,success&&s.done,partial&&s.partial,day.day===dayKey()&&s.current]}><Text style={[s.dayNumber,success&&{color:colors.background}]}>{day.day.slice(-2)}</Text></View>
    </View>;
   })}</View>
   <View style={s.legend}><Text style={s.completeText}>● Finished</Text><Text style={s.partialText}>● In progress</Text><Text style={s.small}>○ Rest / no completion</Text></View>
   <Text style={s.note}>A day counts once, even with multiple workouts. Scheduled rest days keep your streak alive; a missed training day resets it.</Text>
  </View>
 </View>;
}
const s=StyleSheet.create({root:{gap:14},row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:10,flexWrap:'wrap'},today:{backgroundColor:colors.surface,borderWidth:1,borderColor:colors.primary+'45',borderRadius:20,padding:20,gap:12},eyebrow:{color:colors.primary,fontSize:10,fontWeight:'800',letterSpacing:1.5},headline:{color:colors.text,fontSize:23,lineHeight:31,fontWeight:'700'},heading:{color:colors.text,fontSize:16,fontWeight:'700'},small:{color:colors.textSecondary,fontSize:12,lineHeight:18},track:{height:6,borderRadius:3,backgroundColor:colors.border,overflow:'hidden'},fill:{height:6,backgroundColor:colors.primary,borderRadius:3},start:{backgroundColor:colors.primary,borderRadius:10,padding:13,alignItems:'center'},startText:{color:colors.background,fontWeight:'800',fontSize:13},grid:{flexDirection:'row',flexWrap:'wrap',gap:10},tile:{width:'48%',flexGrow:1,padding:14,borderRadius:15,backgroundColor:colors.surface},numberRow:{flexDirection:'row',alignItems:'baseline',gap:6},number:{fontSize:30,fontWeight:'800',color:colors.primary},unit:{fontSize:11,color:colors.textTertiary},calendar:{padding:14,gap:12,borderRadius:16,backgroundColor:colors.surface},week:{flexDirection:'row',flexWrap:'wrap',rowGap:10},day:{width:'14.285%',alignItems:'center',gap:4},dayLabel:{color:colors.textTertiary,fontSize:10},dot:{width:30,height:30,borderRadius:15,alignItems:'center',justifyContent:'center',backgroundColor:colors.surfaceLight},done:{backgroundColor:colors.correct},partial:{backgroundColor:colors.secondary+'65'},current:{borderColor:colors.primary,borderWidth:1.5},dayNumber:{fontSize:11,color:colors.textSecondary,fontWeight:'600'},legend:{flexDirection:'row',gap:12,flexWrap:'wrap'},completeText:{fontSize:11,color:colors.correct},partialText:{fontSize:11,color:colors.secondary},note:{fontSize:11,lineHeight:17,color:colors.textTertiary}});
