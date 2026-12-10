import React, {useCallback,useState} from 'react';
import {View,Text,TextInput,TouchableOpacity,ScrollView,Alert,StyleSheet} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useFocusEffect,useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {TrainingStackParamList} from '../../navigation/types';
import {useAuth} from '../../hooks/useAuth';
import {colors} from '../../theme/colors';

const categories=['Mental Math','Probability','Brainteasers','Derivatives','Market Making','Zetamac'] as const;
type Category=typeof categories[number];
type Workout={id:string;name:string;targets:Partial<Record<Category,number>>;days:number[]};
type State={workouts:Workout[];progress:Record<string,number>};
const empty:State={workouts:[],progress:{}};
const dayKey=()=>{const d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');};
export function WorkoutScreen(){
 const nav=useNavigation<NativeStackNavigationProp<TrainingStackParamList>>();
 const {user}=useAuth();
 const key='workouts-v1:'+ (user?.id ?? 'guest');
 const [state,setState]=useState<State>(empty);
 const [ready,setReady]=useState(false);
 const [editing,setEditing]=useState<Workout|null>(null);
 const [busy,setBusy]=useState(false);
 useFocusEffect(useCallback(()=>{let active=true;setReady(false);setEditing(null);AsyncStorage.getItem(key).then(raw=>{if(active){setState(raw?JSON.parse(raw):empty);setReady(true);}}).catch(()=>Alert.alert('Unable to load workouts'));return()=>{active=false;};},[key]));
 const save=async(next:State)=>{if(busy)return false;setBusy(true);try{await AsyncStorage.setItem(key,JSON.stringify(next));setState(next);return true;}catch{Alert.alert('Unable to save workout');return false;}finally{setBusy(false);}};
 const button=(label:string,onPress:()=>void)=> <TouchableOpacity disabled={busy} style={styles.button} onPress={onPress}><Text style={styles.accent}>{label}</Text></TouchableOpacity>;
 const start=(c:Category)=>{if(c==='Mental Math'||c==='Zetamac')nav.navigate('MentalMathMode');else if(c==='Market Making')nav.navigate('MarketMakingSetup');else nav.navigate('PracticeSetup',{topic:c==='Probability'?'probability':c==='Brainteasers'?'brainteaser':'derivatives'});};
 return <SafeAreaView style={styles.root}><ScrollView contentContainerStyle={styles.content}>
 {button('← Training',()=>nav.goBack())}<Text style={styles.title}>Workouts</Text>
 {!ready?<Text style={styles.text}>Loading…</Text>:editing?<View style={styles.card}>
 <TextInput style={styles.input} placeholder="Workout name" placeholderTextColor={colors.textSecondary} value={editing.name} onChangeText={name=>setEditing({...editing,name})}/>
 <Text style={styles.text}>Daily targets (0 = disabled). Count completed sessions for Mental Math, Market Making and Zetamac; questions for other topics.</Text>
 {categories.map(c=><View key={c} style={styles.row}><Text style={styles.text}>{c}</Text><TextInput style={styles.number} keyboardType="number-pad" value={String(editing.targets[c]??0)} onChangeText={v=>setEditing({...editing,targets:{...editing.targets,[c]:Math.min(999,Number(v.replace(/[^0-9]/g,''))||0)}})}/></View>)}
 <Text style={styles.text}>Repeat on</Text><View style={styles.row}>{['S','M','T','W','T','F','S'].map((d,i)=><TouchableOpacity key={i} style={[styles.day,editing.days.includes(i)&&{backgroundColor:colors.primary}]} onPress={()=>setEditing({...editing,days:editing.days.includes(i)?editing.days.filter(x=>x!==i):[...editing.days,i]})}><Text style={{color:editing.days.includes(i)?colors.background:colors.text}}>{d}</Text></TouchableOpacity>)}</View>
 {button('Save workout',async()=>{if(!editing.name.trim()||!editing.days.length||!categories.some(c=>(editing.targets[c]??0)>0)){Alert.alert('Choose a name, days and at least one target');return;}if(await save({...state,workouts:[...state.workouts.filter(w=>w.id!==editing.id),editing]}))setEditing(null);})}
 {button('Cancel',()=>setEditing(null))}
 </View>:<>
 {button('+ Create workout',()=>setEditing({id:String(Date.now()),name:'',targets:{},days:[0,1,2,3,4,5,6]}))}
 {state.workouts.map(w=>{const today=w.days.includes(new Date().getDay());const active=categories.filter(c=>(w.targets[c]??0)>0);return <View key={w.id} style={styles.card}><Text style={styles.title}>{w.name}</Text><Text style={styles.text}>{today?'Scheduled today':'Rest day'} · Manual progress</Text>
 {active.map(c=>{const k=dayKey()+':'+w.id+':'+c;const n=state.progress[k]??0;const target=w.targets[c]??0;return <View key={c}><View style={styles.row}><Text style={styles.text}>{c} · {n}/{target}</Text>{button('Start',()=>start(c))}</View>{today&&<View style={styles.row}>{button('−',()=>save({...state,progress:{...state.progress,[k]:Math.max(0,n-1)}}))}{button('+1 completed',()=>save({...state,progress:{...state.progress,[k]:Math.min(target,n+1)}}))}</View>}</View>})}
 {button('Edit',()=>setEditing({...w,targets:{...w.targets},days:[...w.days]}))}
 {button('Delete',()=>Alert.alert('Delete workout?',w.name,[{text:'Cancel'},{text:'Delete',style:'destructive',onPress:()=>save({...state,workouts:state.workouts.filter(x=>x.id!==w.id)})}]))}
 </View>})}</>}
 </ScrollView></SafeAreaView>;
}
const styles=StyleSheet.create({root:{flex:1,backgroundColor:colors.background},content:{padding:20,gap:16},title:{color:colors.text,fontSize:24,fontWeight:'bold'},text:{color:colors.text,fontSize:15},accent:{color:colors.primary,fontWeight:'bold'},card:{backgroundColor:colors.surfaceLight,borderRadius:16,padding:16,gap:12},row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:4},button:{padding:12,borderRadius:8,borderWidth:1,borderColor:colors.border,alignItems:'center'},input:{color:colors.text,borderColor:colors.border,borderWidth:1,padding:12,borderRadius:8},number:{color:colors.text,borderColor:colors.border,borderWidth:1,padding:8,minWidth:60,textAlign:'center'},day:{padding:10,borderRadius:8,borderWidth:1,borderColor:colors.border}});
