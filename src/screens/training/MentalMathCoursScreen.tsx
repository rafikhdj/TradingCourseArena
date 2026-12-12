import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { TrainingStackParamList } from '../../navigation/types';
import { Typography } from '../../components/Typography';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { colors } from '../../theme/colors';
import { MENTAL_MATH_METHODS, MethodId } from '../../data/mentalMathMethods';

type NavigationProp = NativeStackNavigationProp<TrainingStackParamList, 'MentalMathCours'>;

const DURATIONS = [60, 120];

// ─── Math Reference Table ────────────────────────────────────────────────────
interface RefSection {
  title: string;
  emoji: string;
  items: { label: string; value: string }[];
}

const MATH_REFERENCE: RefSection[] = [
  {
    title: 'Fractions → Décimales',
    emoji: '½',
    items: [
      { label: '1/2',  value: '0.5'      },
      { label: '1/3',  value: '≈ 0.333'  },
      { label: '2/3',  value: '≈ 0.667'  },
      { label: '1/4',  value: '0.25'     },
      { label: '3/4',  value: '0.75'     },
      { label: '1/5',  value: '0.2'      },
      { label: '2/5',  value: '0.4'      },
      { label: '3/5',  value: '0.6'      },
      { label: '4/5',  value: '0.8'      },
      { label: '1/6',  value: '≈ 0.167'  },
      { label: '5/6',  value: '≈ 0.833'  },
      { label: '1/7',  value: '≈ 0.143'  },
      { label: '2/7',  value: '≈ 0.286'  },
      { label: '3/7',  value: '≈ 0.429'  },
      { label: '1/8',  value: '0.125'    },
      { label: '3/8',  value: '0.375'    },
      { label: '5/8',  value: '0.625'    },
      { label: '7/8',  value: '0.875'    },
      { label: '1/9',  value: '≈ 0.111'  },
      { label: '1/11', value: '≈ 0.0909' },
      { label: '1/12', value: '≈ 0.0833' },
    ],
  },
  {
    title: 'Multiplications Pivots',
    emoji: '×',
    items: [
      { label: '25 × 4',   value: '100'   },
      { label: '50 × 2',   value: '100'   },
      { label: '20 × 5',   value: '100'   },
      { label: '25 × 8',   value: '200'   },
      { label: '75 × 4',   value: '300'   },
      { label: '125 × 4',  value: '500'   },
      { label: '75 × 8',   value: '600'   },
      { label: '125 × 8',  value: '1 000' },
      { label: '33 × 3',   value: '99'    },
      { label: '34 × 3',   value: '102'   },
      { label: '17 × 6',   value: '102'   },
      { label: '18 × 6',   value: '108'   },
      { label: '15 × 7',   value: '105'   },
      { label: '13 × 8',   value: '104'   },
      { label: '12 × 9',   value: '108'   },
      { label: '51 × 4',   value: '204'   },
      { label: '34 × 6',   value: '204'   },
      { label: '57 × 7',   value: '399'   },
      { label: '99 × 3',   value: '297'   },
      { label: '99 × 4',   value: '396'   },
      { label: '99 × 5',   value: '495'   },
    ],
  },
  {
    title: 'Carrés Parfaits',
    emoji: 'n²',
    items: [
      { label: '11²', value: '121' },
      { label: '12²', value: '144' },
      { label: '13²', value: '169' },
      { label: '14²', value: '196' },
      { label: '15²', value: '225' },
      { label: '16²', value: '256' },
      { label: '17²', value: '289' },
      { label: '18²', value: '324' },
      { label: '19²', value: '361' },
      { label: '21²', value: '441' },
      { label: '22²', value: '484' },
      { label: '25²', value: '625' },
      { label: '99²', value: '9 801' },
    ],
  },
  {
    title: 'Puissances de 2',
    emoji: '2ⁿ',
    items: [
      { label: '2⁶',  value: '64'    },
      { label: '2⁷',  value: '128'   },
      { label: '2⁸',  value: '256'   },
      { label: '2⁹',  value: '512'   },
      { label: '2¹⁰', value: '1 024' },
      { label: '2¹¹', value: '2 048' },
      { label: '2¹²', value: '4 096' },
    ],
  },
  {
    title: 'Constantes & Racines',
    emoji: '√',
    items: [
      { label: 'π',      value: '≈ 3.1416' },
      { label: 'e',      value: '≈ 2.7183' },
      { label: '√2',     value: '≈ 1.4142' },
      { label: '√3',     value: '≈ 1.7321' },
      { label: '√5',     value: '≈ 2.2361' },
      { label: '√10',    value: '≈ 3.1623' },
      { label: 'ln(2)',  value: '≈ 0.6931' },
      { label: 'ln(10)', value: '≈ 2.3026' },
    ],
  },
];

export const MentalMathCoursScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const [selectedMethods, setSelectedMethods] = useState<MethodId[]>([]);
  const [duration, setDuration] = useState(60);
  const [expandedMethod, setExpandedMethod] = useState<string | null>(null);

  const toggleMethod = (methodId: MethodId) => {
    setSelectedMethods(prev => {
      if (prev.includes(methodId)) {
        return prev.filter(id => id !== methodId);
      }
      return [...prev, methodId];
    });
  };

  const selectAll = () => {
    setSelectedMethods(MENTAL_MATH_METHODS.map(m => m.id as MethodId));
  };

  const deselectAll = () => {
    setSelectedMethods([]);
  };

  const startCours = () => {
    if (selectedMethods.length === 0) return;
    
    navigation.navigate('MentalMathQuiz', {
      mode: 'cours',
      durationSeconds: duration,
      methodIds: selectedMethods,
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Typography variant="bodyBold" color={colors.primary}>
            ← Back
          </Typography>
        </TouchableOpacity>
        <Typography variant="h2" color={colors.text}>
          Cours - Méthodes
        </Typography>
        <Typography variant="body" color={colors.textSecondary} style={styles.subtitle}>
          Sélectionnez les méthodes à pratiquer
        </Typography>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Duration Selection */}
        <View style={styles.section}>
          <Typography variant="bodyBold" color={colors.textSecondary} style={styles.sectionLabel}>
            Durée
          </Typography>
          <View style={styles.durationContainer}>
            {DURATIONS.map((d) => (
              <TouchableOpacity
                key={d}
                style={[styles.durationButton, duration === d && styles.durationButtonActive]}
                onPress={() => setDuration(d)}
              >
                <Typography 
                  variant="h3" 
                  color={duration === d ? colors.background : colors.text}
                >
                  {d}s
                </Typography>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Quick select buttons */}
        <View style={styles.quickSelect}>
          <TouchableOpacity onPress={selectAll} style={styles.quickButton}>
            <Typography variant="caption" color={colors.primary}>
              Tout sélectionner
            </Typography>
          </TouchableOpacity>
          <TouchableOpacity onPress={deselectAll} style={styles.quickButton}>
            <Typography variant="caption" color={colors.textSecondary}>
              Tout désélectionner
            </Typography>
          </TouchableOpacity>
        </View>

        {/* Methods List */}
        <View style={styles.methodsList}>
          {MENTAL_MATH_METHODS.map((method) => {
            const isSelected = selectedMethods.includes(method.id as MethodId);
            const isExpanded = expandedMethod === method.id;
            
            return (
              <View key={method.id}>
                <TouchableOpacity
                  style={[styles.methodCard, isSelected && styles.methodCardSelected]}
                  onPress={() => toggleMethod(method.id as MethodId)}
                  onLongPress={() => setExpandedMethod(isExpanded ? null : method.id)}
                >
                  <View style={styles.methodHeader}>
                    <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                      {isSelected && (
                        <Typography variant="caption" color={colors.background}>✓</Typography>
                      )}
                    </View>
                    <View style={styles.methodInfo}>
                      <Typography variant="bodyBold" color={colors.text}>
                        {method.id}: {method.title}
                      </Typography>
                      <Typography variant="caption" color={colors.primary}>
                        {method.formula}
                      </Typography>
                    </View>
                    <TouchableOpacity 
                      onPress={() => setExpandedMethod(isExpanded ? null : method.id)}
                      style={styles.expandButton}
                    >
                      <Typography variant="body" color={colors.textSecondary}>
                        {isExpanded ? '▲' : '▼'}
                      </Typography>
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
                
                {isExpanded && (
                  <Card style={styles.expandedContent}>
                    <Typography variant="body" color={colors.textSecondary}>
                      {method.description}
                    </Typography>
                    <View style={styles.exampleBox}>
                      <Typography variant="captionBold" color={colors.primary}>
                        Exemple:
                      </Typography>
                      <Typography variant="caption" color={colors.text}>
                        {method.example}
                      </Typography>
                    </View>
                  </Card>
                )}
              </View>
            );
          })}
        </View>

        {/* ── Référence — Nombres à connaître ─────────────────────────── */}
        <View style={styles.refContainer}>
          <Typography variant="h3" color={colors.text}>
            📚 Nombres à connaître
          </Typography>
          <Typography variant="caption" color={colors.textSecondary} style={{ marginTop: 2, marginBottom: 4 }}>
            Référence rapide à mémoriser pour le calcul mental en trading.
          </Typography>

          {MATH_REFERENCE.map((section) => (
            <View key={section.title} style={styles.refSection}>
              {/* Section header */}
              <View style={styles.refSectionHeader}>
                <View style={styles.refEmojiBadge}>
                  <Typography variant="captionBold" color={colors.primary}>{section.emoji}</Typography>
                </View>
                <Typography variant="bodyBold" color={colors.text}>{section.title}</Typography>
              </View>

              {/* Two-column table */}
              <View style={styles.refTable}>
                {section.items.map((item, i) => (
                  <View
                    key={i}
                    style={[styles.refRow, i % 2 === 0 && styles.refRowEven]}
                  >
                    <Typography variant="captionBold" color={colors.text} style={styles.refLabel}>
                      {item.label}
                    </Typography>
                    <Typography variant="captionBold" color={colors.correct} style={styles.refValue}>
                      {item.value}
                    </Typography>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Typography variant="caption" color={colors.textSecondary} style={styles.selectionCount}>
          {selectedMethods.length} méthode{selectedMethods.length !== 1 ? 's' : ''} sélectionnée{selectedMethods.length !== 1 ? 's' : ''}
        </Typography>
        <Button
          title="Commencer le cours"
          onPress={startCours}
          variant="primary"
          size="large"
          fullWidth
          disabled={selectedMethods.length === 0}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: 24,
    paddingBottom: 16,
  },
  backButton: {
    marginBottom: 16,
  },
  subtitle: {
    marginTop: 8,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 24,
    paddingTop: 8,
    gap: 20,
  },
  section: {
    gap: 12,
  },
  sectionLabel: {
    marginLeft: 4,
  },
  durationContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  durationButton: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
  },
  durationButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  quickSelect: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickButton: {
    padding: 8,
  },
  methodsList: {
    gap: 8,
  },
  methodCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: colors.border,
  },
  methodCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10',
  },
  methodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  methodInfo: {
    flex: 1,
    gap: 2,
  },
  expandButton: {
    padding: 4,
  },
  // Math Reference section
  refContainer: {
    gap: 16,
  },
  refSection: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  refSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    backgroundColor: colors.surfaceLight,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  refEmojiBadge: {
    width: 30, height: 30, borderRadius: 8,
    backgroundColor: colors.primary + '15',
    alignItems: 'center', justifyContent: 'center',
  },
  refTable: {
    // two-column grid via rows
  },
  refRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  refRowEven: {
    backgroundColor: colors.surfaceLight + '60',
  },
  refLabel: {
    flex: 1,
  },
  refValue: {
    minWidth: 80,
    textAlign: 'right',
  },
  expandedContent: {
    marginTop: 8,
    marginLeft: 36,
    padding: 12,
    gap: 8,
  },
  exampleBox: {
    backgroundColor: colors.surfaceLight,
    padding: 10,
    borderRadius: 8,
    gap: 4,
  },
  footer: {
    padding: 24,
    paddingTop: 12,
    gap: 8,
  },
  selectionCount: {
    textAlign: 'center',
  },
});
