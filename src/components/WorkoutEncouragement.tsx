import React from 'react';
import {StyleSheet,Text,View} from 'react-native';
import {colors} from '../theme/colors';
export function WorkoutEncouragement({message,name,compact=false}:{message:string;name?:string;compact?:boolean}){
 return <View style={[s.card,compact&&{padding:12,gap:6}]} accessibilityLabel="Workout finished encouragement">
  <Text style={s.eyebrow}>WORKOUT COMPLETE</Text>
  {!!name&&!compact&&<Text style={s.name}>{name}</Text>}
  <Text style={[s.message,compact&&{fontSize:16,lineHeight:22}]}>“{message}”</Text>
  {!compact&&<Text style={s.caption}>Take the win. Carry the lesson into your next session.</Text>}
 </View>;
}
const s=StyleSheet.create({card:{padding:18,gap:10,backgroundColor:colors.surface,borderRadius:16,borderLeftWidth:3,borderLeftColor:colors.primary},eyebrow:{fontSize:11,fontWeight:'800',letterSpacing:1.6,color:colors.primary},name:{fontSize:16,fontWeight:'700',color:colors.text},message:{fontSize:19,lineHeight:28,fontWeight:'600',color:colors.text},caption:{fontSize:12,lineHeight:18,color:colors.textSecondary}});
