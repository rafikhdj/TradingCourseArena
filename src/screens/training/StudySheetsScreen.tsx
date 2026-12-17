import React, { useState } from 'react';
import { View, FlatList, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Typography } from '../../components/Typography';
import { RichContent } from '../../components/RichContent';
import { MathFormula } from '../../components/MathFormula';
import { studyReferenceSheets, referenceSections, findReferenceSheets, type ReferenceSection } from '../../data/studyReferenceSheets';
import { colors } from '../../theme/colors';

export const StudySheetsScreen = () => {
  const navigation = useNavigation();
  const [section, setSection] = useState<ReferenceSection>('series');
  const [query, setQuery] = useState('');
  const [opened, setOpened] = useState<Set<string>>(new Set(['geometric-series']));
  const visible = findReferenceSheets(section, query);
  const toggle = (id: string) => setOpened(previous => { const next = new Set(previous); if(next.has(id)) next.delete(id); else next.add(id); return next; });
  return <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
    <View style={styles.header}>
      <TouchableOpacity onPress={() => navigation.goBack()} accessibilityRole="button"><Typography color={colors.primary}>← Retour</Typography></TouchableOpacity>
      <Typography variant="h2">Fiches de référence</Typography>
      <Typography variant="body" color={colors.textSecondary}>L’essentiel de l’appendice : formules, conditions et exemples pour réviser.</Typography>
      <TextInput value={query} onChangeText={setQuery} placeholder="Rechercher dans cette rubrique…" placeholderTextColor={colors.textTertiary} accessibilityLabel="Rechercher une fiche" style={styles.search} />
      <View style={styles.tabs} accessibilityRole="tablist">
        {referenceSections.map(s => <TouchableOpacity key={s.id} accessibilityRole="tab" accessibilityState={{selected:section===s.id}} onPress={() => {setSection(s.id);setQuery('');}} style={[styles.tab, section===s.id && styles.active]}>
          <Typography variant="captionBold" color={section===s.id ? colors.primary : colors.textSecondary}>{s.label} · {studyReferenceSheets.filter(f=>f.section===s.id).length}</Typography>
        </TouchableOpacity>)}
      </View>
    </View>
    <FlatList key={section} data={visible} extraData={opened} keyExtractor={s => s.id} contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled"
      ListEmptyComponent={<Typography color={colors.textSecondary}>Aucune fiche ne correspond à cette recherche.</Typography>}
      ListFooterComponent={<Typography variant="caption" color={colors.textTertiary} style={styles.footer}>Adapté de l’appendice du document fourni. Les approximations sont distinguées des résultats exacts. Disponible hors ligne.</Typography>}
      renderItem={({item}) => <View style={styles.card}>
        <Typography variant="h3">{item.title}</Typography>
        <Typography variant="caption" color={colors.textSecondary}>{item.trigger}</Typography>
        <MathFormula formula={item.formula} />
        <TouchableOpacity accessibilityRole="button" accessibilityLabel={`${opened.has(item.id)?'Masquer':'Afficher'} les explications : ${item.title}`} accessibilityState={{expanded:opened.has(item.id)}} onPress={() => toggle(item.id)} style={styles.toggle}>
          <Typography variant="bodyBold" color={colors.primary}>{opened.has(item.id)?'Masquer les explications −':'Conditions et exemple +'}</Typography>
        </TouchableOpacity>
        {opened.has(item.id) && <RichContent content={item.explanation} />}
      </View>} />
  </SafeAreaView>;
};
const styles = StyleSheet.create({
  container:{flex:1,backgroundColor:colors.background}, header:{padding:16,gap:12},
  search:{backgroundColor:colors.surface,borderWidth:1,borderColor:colors.border,borderRadius:10,padding:12,color:colors.text,fontSize:16},
  tabs:{flexDirection:'row',flexWrap:'wrap',gap:8},tab:{paddingHorizontal:12,paddingVertical:10,borderRadius:8,borderWidth:1,borderColor:colors.border},active:{borderColor:colors.primary,backgroundColor:colors.surfaceLight},
  list:{padding:16,paddingTop:0,paddingBottom:40,gap:16},card:{padding:16,gap:8,backgroundColor:colors.surface,borderRadius:14,borderWidth:1,borderColor:colors.border},toggle:{paddingVertical:8},footer:{marginTop:8,lineHeight:20},
});
