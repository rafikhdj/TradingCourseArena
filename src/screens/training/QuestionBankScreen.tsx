import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { TrainingStackParamList } from '../../navigation/types';
import { Typography } from '../../components/Typography';
import { colors } from '../../theme/colors';
import { Topic, Question } from '../../types';
import { useQuestionProgress } from '../../hooks/useQuestionProgress';
import { supabase } from '../../services/supabaseClient';
import { useQuery } from '@tanstack/react-query';

type NavigationProp = NativeStackNavigationProp<TrainingStackParamList, 'QuestionBank'>;
type RoutePropType = RouteProp<TrainingStackParamList, 'QuestionBank'>;

type FilterMode = 'all' | 'saved' | 'completed' | 'todo';
type DiffFilter = 0 | 1 | 2 | 3 | 4 | 5; // 0 = toutes

const FILTER_OPTIONS: { id: FilterMode; label: string; emoji: string }[] = [
  { id: 'all', label: 'Toutes', emoji: '📋' },
  { id: 'saved', label: 'Sauvegardées', emoji: '🔖' },
  { id: 'completed', label: 'Vues', emoji: '✅' },
  { id: 'todo', label: 'À faire', emoji: '⏳' },
];

const DIFF_OPTIONS: { id: DiffFilter; label: string; color: string }[] = [
  { id: 0, label: 'Tous niveaux', color: colors.textSecondary },
  { id: 1, label: 'Très facile', color: '#4ECDC4' },
  { id: 2, label: 'Facile', color: '#A8E063' },
  { id: 3, label: 'Moyen', color: '#FFA500' },
  { id: 4, label: 'Difficile', color: '#FF6B6B' },
  { id: 5, label: 'Très difficile', color: '#FF3366' },
];

const DIFFICULTY_LABELS: Record<number, { label: string; color: string }> = {
  1: { label: 'Très facile', color: '#4ECDC4' },
  2: { label: 'Facile', color: '#A8E063' },
  3: { label: 'Moyen', color: '#FFA500' },
  4: { label: 'Difficile', color: '#FF6B6B' },
  5: { label: 'Très difficile', color: '#FF3366' },
};

const useAllTopicQuestions = (topic: Topic) =>
  useQuery<Question[]>({
    queryKey: ['allQuestions', topic],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('questions')
        .select('*')
        .eq('topic', topic)
        .order('difficulty', { ascending: true });
      if (error) throw error;
      return (data ?? []) as Question[];
    },
    staleTime: 60_000,
  });

// ─── Question card ────────────────────────────────────────────────────────────
const QuestionCard: React.FC<{
  question: Question;
  isCompleted: boolean;
  isSaved: boolean;
  onToggleCompleted: () => void;
  onToggleSaved: () => void;
  onEdit: () => void;
}> = ({ question, isCompleted, isSaved, onToggleCompleted, onToggleSaved, onEdit }) => {
  const [expanded, setExpanded] = useState(false);
  const diff = DIFFICULTY_LABELS[question.difficulty] ?? { label: 'N/A', color: colors.textTertiary };

  return (
    <View style={[styles.card, isCompleted && styles.cardCompleted]}>
      {/* Header */}
      <TouchableOpacity
        style={styles.cardHeader}
        onPress={() => setExpanded((v) => !v)}
        activeOpacity={0.8}
      >
        <View style={styles.cardHeaderLeft}>
          <View style={[styles.diffBadge, { backgroundColor: diff.color + '28' }]}>
            <Typography variant="caption" style={{ color: diff.color }}>
              {diff.label}
            </Typography>
          </View>
          {question.type === 'mcq' && (
            <View style={styles.typeBadge}>
              <Typography variant="caption" color={colors.primary}>
                QCM
              </Typography>
            </View>
          )}
        </View>
        <Typography variant="caption" color={colors.textTertiary}>
          {expanded ? '▲' : '▼'}
        </Typography>
      </TouchableOpacity>

      {/* Statement */}
      <TouchableOpacity onPress={() => setExpanded((v) => !v)} activeOpacity={0.85}>
        <Typography
          variant="body"
          color={colors.text}
          style={styles.statement}
          numberOfLines={expanded ? undefined : 3}
        >
          {question.statement}
        </Typography>
      </TouchableOpacity>

      {/* Expanded content */}
      {expanded && (
        <View style={styles.expandedBlock}>
          {/* MCQ choices */}
          {question.choices && question.choices.length > 0 && (
            <View style={styles.choicesBlock}>
              {question.choices.map((c) => (
                <View key={c.id} style={styles.choiceRow}>
                  <Typography variant="captionBold" color={colors.primary} style={styles.choiceId}>
                    {c.id.toUpperCase()}.
                  </Typography>
                  <Typography variant="caption" color={colors.textSecondary} style={styles.choiceLabel}>
                    {c.label}
                  </Typography>
                </View>
              ))}
            </View>
          )}

          {/* Answer */}
          <View style={styles.answerBlock}>
            <Typography variant="captionBold" color={colors.correct}>
              Réponse :{'  '}
              <Typography variant="caption" color={colors.text}>
                {Array.isArray(question.answer)
                  ? question.answer.join(', ')
                  : String(question.answer)}
              </Typography>
            </Typography>
          </View>

          {/* Explanation */}
          {!!question.explanation && (
            <View style={styles.explanationBlock}>
              <Typography variant="captionBold" color={colors.textSecondary}>
                Explication
              </Typography>
              <Typography variant="caption" color={colors.textSecondary} style={styles.explanationText}>
                {question.explanation}
              </Typography>
            </View>
          )}
        </View>
      )}

      {/* Action buttons */}
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={[styles.actionBtn, isSaved && styles.actionBtnActive]}
          onPress={onToggleSaved}
          activeOpacity={0.75}
        >
          <Typography variant="caption" color={isSaved ? colors.primary : colors.textTertiary}>
            {isSaved ? '🔖 Sauvegardée' : '🔖 Sauvegarder'}
          </Typography>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, isCompleted && styles.actionBtnDone]}
          onPress={onToggleCompleted}
          activeOpacity={0.75}
        >
          <Typography variant="caption" color={isCompleted ? colors.correct : colors.textTertiary}>
            {isCompleted ? '✅ Vue' : '○ Marquer vue'}
          </Typography>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionBtn}
          onPress={onEdit}
          activeOpacity={0.75}
        >
          <Typography variant="caption" color={colors.textTertiary}>✏️ Modifier</Typography>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ─── Main screen ──────────────────────────────────────────────────────────────
export const QuestionBankScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RoutePropType>();
  const { topic } = route.params;

  const [filter, setFilter] = useState<FilterMode>('all');
  const [diffFilter, setDiffFilter] = useState<DiffFilter>(0);
  const [search, setSearch] = useState('');

  const { data: allQuestions = [], isLoading: questionsLoading } = useAllTopicQuestions(topic);
  const { progressMap, isLoading: progressLoading, toggleCompleted, toggleSaved } =
    useQuestionProgress(topic);

  const isLoading = questionsLoading || progressLoading;

  const filteredQuestions = useMemo(() => {
    let list = allQuestions;

    // Search filter
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((question) =>
        question.statement.toLowerCase().includes(q)
      );
    }

    // Difficulty filter
    if (diffFilter !== 0) {
      list = list.filter((q) => q.difficulty === diffFilter);
    }

    // Status filter
    if (filter === 'saved') {
      list = list.filter((q) => progressMap[q.id]?.is_saved);
    } else if (filter === 'completed') {
      list = list.filter((q) => progressMap[q.id]?.is_completed);
    } else if (filter === 'todo') {
      list = list.filter((q) => !progressMap[q.id]?.is_completed);
    }

    return list;
  }, [allQuestions, progressMap, filter, diffFilter, search]);

  // Stats summary
  const totalCompleted = allQuestions.filter((q) => progressMap[q.id]?.is_completed).length;
  const totalSaved = allQuestions.filter((q) => progressMap[q.id]?.is_saved).length;

  const TOPIC_LABEL: Record<string, string> = {
    probability: 'Probabilités',
    brainteaser: 'Brainteaser',
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Fixed header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Typography variant="bodyBold" color={colors.primary}>
            ← Back
          </Typography>
        </TouchableOpacity>
        <Typography variant="h2" color={colors.text}>
          {TOPIC_LABEL[topic] ?? topic} — Cours
        </Typography>

        {/* Summary badges */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryBadge}>
            <Typography variant="captionBold" color={colors.textSecondary}>
              {allQuestions.length} questions
            </Typography>
          </View>
          <View style={[styles.summaryBadge, { borderColor: colors.correct + '60' }]}>
            <Typography variant="captionBold" color={colors.correct}>
              ✅ {totalCompleted} vues
            </Typography>
          </View>
          <View style={[styles.summaryBadge, { borderColor: colors.primary + '60' }]}>
            <Typography variant="captionBold" color={colors.primary}>
              🔖 {totalSaved}
            </Typography>
          </View>
        </View>

        {/* Search */}
        <View style={styles.searchBar}>
          <Typography variant="body" color={colors.textTertiary} style={styles.searchIcon}>
            🔍
          </Typography>
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher..."
            placeholderTextColor={colors.textTertiary}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Typography variant="body" color={colors.textTertiary}>✕</Typography>
            </TouchableOpacity>
          )}
        </View>

        {/* Status filter pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTER_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.id}
              style={[styles.filterPill, filter === opt.id && styles.filterPillActive]}
              onPress={() => setFilter(opt.id)}
              activeOpacity={0.75}
            >
              <Typography
                variant="captionBold"
                color={filter === opt.id ? colors.background : colors.textSecondary}
              >
                {opt.emoji} {opt.label}
              </Typography>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Difficulty filter pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {DIFF_OPTIONS.map((opt) => {
            const isActive = diffFilter === opt.id;
            return (
              <TouchableOpacity
                key={opt.id}
                style={[
                  styles.filterPill,
                  isActive && { backgroundColor: opt.color, borderColor: opt.color },
                ]}
                onPress={() => setDiffFilter(opt.id)}
                activeOpacity={0.75}
              >
                <Typography
                  variant="captionBold"
                  color={isActive ? colors.background : opt.color}
                >
                  {opt.label}
                </Typography>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Question list */}
      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : filteredQuestions.length === 0 ? (
        <View style={styles.centered}>
          <Typography variant="body" color={colors.textSecondary} style={{ textAlign: 'center' }}>
            {search
              ? 'Aucune question ne correspond à votre recherche.'
              : filter === 'saved'
              ? 'Vous n\'avez pas encore sauvegardé de questions.'
              : filter === 'completed'
              ? 'Vous n\'avez pas encore vu de questions.'
              : filter === 'todo'
              ? '🎉 Toutes les questions ont été vues !'
              : 'Aucune question disponible pour ce thème.'}
          </Typography>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        >
          <Typography variant="caption" color={colors.textTertiary} style={styles.count}>
            {filteredQuestions.length} question{filteredQuestions.length > 1 ? 's' : ''}
          </Typography>
          {filteredQuestions.map((q) => (
            <QuestionCard
              key={q.id}
              question={q}
              isCompleted={!!progressMap[q.id]?.is_completed}
              isSaved={!!progressMap[q.id]?.is_saved}
              onToggleCompleted={() => toggleCompleted(q.id)}
              onToggleSaved={() => toggleSaved(q.id)}
              onEdit={() => navigation.navigate('QuestionEditor', { questionId: q.id, topic })}
            />
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  backButton: {},
  summaryRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  summaryBadge: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  searchIcon: {
    fontSize: 16,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
    padding: 0,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
  },
  filterPill: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  filterPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  // List
  list: {
    padding: 16,
    paddingBottom: 100,
    gap: 12,
  },
  count: {
    marginBottom: 4,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  // Card
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 10,
  },
  cardCompleted: {
    borderColor: colors.correct + '50',
    backgroundColor: colors.correct + '08',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  diffBadge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  typeBadge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: colors.primary + '60',
  },
  statement: {
    lineHeight: 22,
  },
  expandedBlock: {
    gap: 10,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  choicesBlock: {
    gap: 6,
  },
  choiceRow: {
    flexDirection: 'row',
    gap: 6,
  },
  choiceId: {
    width: 24,
  },
  choiceLabel: {
    flex: 1,
  },
  answerBlock: {
    backgroundColor: colors.correct + '15',
    borderRadius: 8,
    padding: 10,
  },
  explanationBlock: {
    gap: 4,
  },
  explanationText: {
    lineHeight: 20,
  },
  // Action buttons
  cardActions: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  actionBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionBtnActive: {
    borderColor: colors.primary + '80',
    backgroundColor: colors.primary + '15',
  },
  actionBtnDone: {
    borderColor: colors.correct + '80',
    backgroundColor: colors.correct + '15',
  },
});
