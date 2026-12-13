import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { TrainingStackParamList } from '../../navigation/types';
import { Typography } from '../../components/Typography';
import { RichContent } from '../../components/RichContent';
import { useQueryClient } from '@tanstack/react-query';
import { colors } from '../../theme/colors';
import { supabase } from '../../services/supabaseClient';

type NavigationProp = NativeStackNavigationProp<TrainingStackParamList, 'QuestionEditor'>;
type RouteProps = RouteProp<TrainingStackParamList, 'QuestionEditor'>;

interface Choice { id: string; label: string; }

interface QuestionData {
  id: string;
  statement: string;
  answer: any;
  explanation: string | null;
  type: 'mcq' | 'numeric' | 'free_text';
  choices: Choice[] | null;
  difficulty: number;
  topic: string;
}

const DIFFICULTY_LABELS: Record<number, string> = {
  1: '⭐ Très facile',
  2: '⭐⭐ Facile',
  3: '⭐⭐⭐ Moyen',
  4: '⭐⭐⭐⭐ Difficile',
  5: '⭐⭐⭐⭐⭐ Très difficile',
};

// Helper: extract the raw string answer ID from JSONB
const parseAnswerId = (answer: any): string => {
  if (Array.isArray(answer)) return String(answer[0] ?? '');
  return String(answer ?? '');
};

export const QuestionEditorScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const { questionId } = route.params;
  const queryClient = useQueryClient();
  const [preview, setPreview] = useState(false);

  const [question, setQuestion] = useState<QuestionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Editable fields
  const [statement, setStatement] = useState('');
  const [explanation, setExplanation] = useState('');
  const [correctAnswerId, setCorrectAnswerId] = useState('');
  const [choices, setChoices] = useState<Choice[]>([]);
  const [freeAnswer, setFreeAnswer] = useState('');
  const [difficulty, setDifficulty] = useState(3);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('questions')
        .select('*')
        .eq('id', questionId)
        .single();
      if (error || !data) {
        Alert.alert('Erreur', 'Impossible de charger la question.');
        navigation.goBack();
        return;
      }
      const q = data as QuestionData;
      setQuestion(q);
      setStatement(q.statement ?? '');
      setExplanation(q.explanation ?? '');
      setDifficulty(q.difficulty ?? 3);
      if (q.type === 'mcq') {
        setChoices(q.choices ?? []);
        setCorrectAnswerId(parseAnswerId(q.answer));
      } else {
        setFreeAnswer(parseAnswerId(q.answer));
      }
      setIsLoading(false);
    };
    load();
  }, [questionId, navigation]);

  const handleSave = async () => {
    if (!question) return;
    if (!statement.trim()) {
      Alert.alert('Validation', 'La question ne peut pas être vide.');
      return;
    }

    setIsSaving(true);
    try {
      let answerToSave: any;
      let choicesToSave: Choice[] | null = null;

      if (question.type === 'mcq') {
        // Validate all choices are filled
        if (choices.some(c => !c.label.trim())) {
          Alert.alert('Validation', 'Tous les choix doivent avoir un label.');
          setIsSaving(false);
          return;
        }
        if (!correctAnswerId) {
          Alert.alert('Validation', "Sélectionnez la bonne réponse.");
          setIsSaving(false);
          return;
        }
        answerToSave = correctAnswerId;
        choicesToSave = choices;
      } else {
        answerToSave = freeAnswer.trim();
      }

      const { data: saved, error } = await supabase
        .from('questions')
        .update({
          statement: statement.trim(),
          answer: answerToSave,
          explanation: explanation.trim() || null,
          difficulty,
          ...(choicesToSave !== null ? { choices: choicesToSave } : {}),
        })
        .eq('id', questionId)
        .select('id')
        .single();

      if (error) throw error;
      if (!saved) throw new Error('La question n’a pas été modifiée. Vérifiez vos droits Supabase.');
      await queryClient.invalidateQueries({ queryKey: ['allQuestions', question.topic] });
      await queryClient.invalidateQueries({ queryKey: ['questions'] });
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Erreur', err?.message ?? 'Sauvegarde échouée.');
    } finally {
      setIsSaving(false);
    }
  };

  const updateChoiceLabel = (id: string, label: string) => {
    setChoices(prev => prev.map(c => c.id === id ? { ...c, label } : c));
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.centered}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Typography variant="bodyBold" color={colors.primary}>← Annuler</Typography>
        </TouchableOpacity>
        <Typography variant="h3" color={colors.text}>✏️ Modifier la question</Typography>
        <TouchableOpacity
          style={[styles.saveBtn, isSaving && { opacity: 0.5 }]}
          onPress={handleSave}
          disabled={isSaving}
        >
          {isSaving
            ? <ActivityIndicator color={colors.background} size="small" />
            : <Typography variant="bodyBold" color={colors.background}>Sauvegarder</Typography>
          }
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Statement */}
          <View style={styles.field}>
            <Typography variant="captionBold" color={colors.textSecondary} style={styles.label}>
              QUESTION
            </Typography>
            <TextInput
              style={[styles.input, styles.multilineInput]}
              value={statement}
              onChangeText={setStatement}
              multiline
              placeholder="Énoncé de la question..."
              placeholderTextColor={colors.textTertiary}
            />
          </View>

          {/* Difficulty */}
          <View style={styles.field}>
            <Typography variant="captionBold" color={colors.textSecondary} style={styles.label}>
              DIFFICULTÉ
            </Typography>
            <View style={styles.diffRow}>
              {[1, 2, 3, 4, 5].map(d => (
                <TouchableOpacity
                  key={d}
                  style={[styles.diffBtn, difficulty === d && styles.diffBtnActive]}
                  onPress={() => setDifficulty(d)}
                >
                  <Typography
                    variant="caption"
                    color={difficulty === d ? colors.background : colors.text}
                  >
                    {d}
                  </Typography>
                </TouchableOpacity>
              ))}
            </View>
            <Typography variant="caption" color={colors.textTertiary}>
              {DIFFICULTY_LABELS[difficulty]}
            </Typography>
          </View>

          {/* MCQ Choices */}
          {question?.type === 'mcq' && (
            <View style={styles.field}>
              <Typography variant="captionBold" color={colors.textSecondary} style={styles.label}>
                CHOIX (tapez pour modifier · cercle = bonne réponse)
              </Typography>
              {choices.map(choice => (
                <TouchableOpacity
                  key={choice.id}
                  style={[
                    styles.choiceRow,
                    correctAnswerId === choice.id && styles.choiceRowCorrect,
                  ]}
                  onPress={() => setCorrectAnswerId(choice.id)}
                  activeOpacity={0.8}
                >
                  <View style={[
                    styles.radioCircle,
                    correctAnswerId === choice.id && styles.radioCircleActive,
                  ]}>
                    {correctAnswerId === choice.id && (
                      <View style={styles.radioFill} />
                    )}
                  </View>
                  <Typography variant="captionBold" color={colors.primary} style={styles.choiceId}>
                    {choice.id.toUpperCase()}.
                  </Typography>
                  <TextInput
                    style={styles.choiceInput}
                    value={choice.label}
                    onChangeText={label => updateChoiceLabel(choice.id, label)}
                    placeholder={`Choix ${choice.id.toUpperCase()}...`}
                    placeholderTextColor={colors.textTertiary}
                    multiline
                  />
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Numeric / Free text answer */}
          {question?.type !== 'mcq' && (
            <View style={styles.field}>
              <Typography variant="captionBold" color={colors.textSecondary} style={styles.label}>
                RÉPONSE CORRECTE
              </Typography>
              <TextInput
                style={[styles.input, question?.type === 'free_text' && styles.multilineInput]}
                value={freeAnswer}
                multiline={question?.type === 'free_text'}
                onChangeText={setFreeAnswer}
                placeholder={question?.type === 'numeric' ? "ex: 0.75 ou 3/4" : "Réponse..."}
                placeholderTextColor={colors.textTertiary}
                keyboardType={question?.type === 'numeric' ? 'default' : 'default'}
              />
            </View>
          )}

          {/* Explanation */}
          <View style={styles.field}>
            <Typography variant="captionBold" color={colors.textSecondary} style={styles.label}>
              CORRECTION DÉTAILLÉE
            </Typography>
            <TextInput
              style={[styles.input, styles.multilineInput]}
              value={explanation}
              onChangeText={setExplanation}
              multiline
              placeholder="Explication de la réponse..."
              placeholderTextColor={colors.textTertiary}
            />
            <Typography variant="caption" color={colors.textSecondary}>
              {'Utilisez ## pour un titre, **texte** pour du gras et une formule entre deux lignes $$, par exemple \\frac{1}{2}.'}
            </Typography>
            <TouchableOpacity onPress={() => setPreview(v => !v)}>
              <Typography variant="bodyBold" color={colors.primary}>{preview ? 'Masquer l’aperçu' : 'Voir le rendu de la correction'}</Typography>
            </TouchableOpacity>
            {preview && <RichContent content={explanation || 'Aucune correction saisie.'} />}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  backBtn: { paddingVertical: 4 },
  saveBtn: {
    backgroundColor: colors.correct, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 8,
    justifyContent: 'center', alignItems: 'center',
    minWidth: 100,
  },

  content: { padding: 16, paddingBottom: 60, gap: 20 },
  field: { gap: 8 },
  label: { textTransform: 'uppercase', letterSpacing: 0.6 },

  input: {
    backgroundColor: colors.surface, borderRadius: 12,
    borderWidth: 1, borderColor: colors.border,
    paddingHorizontal: 14, paddingVertical: 12,
    color: colors.text, fontSize: 15,
  },
  multilineInput: { minHeight: 80, textAlignVertical: 'top' },

  diffRow: { flexDirection: 'row', gap: 8 },
  diffBtn: {
    width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  diffBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },

  choiceRow: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    backgroundColor: colors.surface, borderRadius: 12,
    borderWidth: 1, borderColor: colors.border, padding: 12,
  },
  choiceRowCorrect: { borderColor: colors.correct, backgroundColor: colors.correct + '12' },
  radioCircle: {
    width: 22, height: 22, borderRadius: 11, borderWidth: 2,
    borderColor: colors.border, alignItems: 'center', justifyContent: 'center',
    marginTop: 2,
  },
  radioCircleActive: { borderColor: colors.correct },
  radioFill: {
    width: 11, height: 11, borderRadius: 6, backgroundColor: colors.correct,
  },
  choiceId: { marginTop: 2, minWidth: 20 },
  choiceInput: {
    flex: 1, color: colors.text, fontSize: 14, lineHeight: 20,
    paddingTop: 0,
  },
});
