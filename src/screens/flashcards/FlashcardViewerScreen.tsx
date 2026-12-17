import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { TrainingStackParamList } from '../../navigation/types';
import { Typography } from '../../components/Typography';
import { colors } from '../../theme/colors';
import { supabase } from '../../services/supabaseClient';
import { useAuth } from '../../hooks/useAuth';

type NavigationProp = NativeStackNavigationProp<TrainingStackParamList, 'FlashcardViewer'>;
type ScreenRouteProp = RouteProp<TrainingStackParamList, 'FlashcardViewer'>;

interface FlashcardTag {
  id: string;
  name: string;
}

interface Flashcard {
  id: string;
  question: string;
  hint: string | null;
  answer: string;
  formulas: string[];
  graph_type: string | null;
  tag_id: string | null;
  order_index: number;
}

type ProgressStatus = 'known' | 'to_review';

const GRAPH_W = Dimensions.get('window').width - 120;
const GRAPH_H = 140;

const payoffData: Record<string, { points: [number, number][]; label: string; color: string }> = {
  call_long:      { points: [[-2,-1],[-1,-1],[0,-1],[1,0],[2,1]], label: 'Long Call', color: '#4ECDC4' },
  call_short:     { points: [[-2,1],[-1,1],[0,1],[1,0],[2,-1]], label: 'Short Call', color: '#FF6B6B' },
  put_long:       { points: [[-2,1],[-1,0],[0,-1],[1,-1],[2,-1]], label: 'Long Put', color: '#4ECDC4' },
  put_short:      { points: [[-2,-1],[-1,0],[0,1],[1,1],[2,1]], label: 'Short Put', color: '#FF6B6B' },
  straddle_long:  { points: [[-2,1],[-1,0],[0,-1],[1,0],[2,1]], label: 'Long Straddle', color: '#4ECDC4' },
  straddle_short: { points: [[-2,-1],[-1,0],[0,1],[1,0],[2,-1]], label: 'Short Straddle', color: '#FF6B6B' },
  strangle_long:  { points: [[-3,1],[-2,0],[-1,-0.5],[0,-0.5],[1,0],[2,1]], label: 'Long Strangle', color: '#4ECDC4' },
  strangle_short: { points: [[-3,-1],[-2,0],[-1,0.5],[0,0.5],[1,0],[2,-1]], label: 'Short Strangle', color: '#FF6B6B' },
  bull_spread:    { points: [[-2,-0.5],[-1,-0.5],[0,0],[1,0.5],[2,0.5]], label: 'Bull Spread', color: '#4ECDC4' },
  bear_spread:    { points: [[-2,0.5],[-1,0.5],[0,0],[1,-0.5],[2,-0.5]], label: 'Bear Spread', color: '#FF6B6B' },
  butterfly_long: { points: [[-2,0],[-1,0],[0,1],[1,0],[2,0]], label: 'Long Butterfly', color: '#4ECDC4' },
  iron_condor:    { points: [[-3,0],[-2,0],[-1,0.5],[0,0.5],[1,0],[ 2,0]], label: 'Iron Condor', color: '#FFA500' },
};

const PayoffGraph: React.FC<{ graphType: string }> = ({ graphType }) => {
  const data = payoffData[graphType];
  if (!data) return null;

  const xs = data.points.map(p => p[0]);
  const ys = data.points.map(p => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys) - 0.3, maxY = Math.max(...ys) + 0.3;
  const rangeX = maxX - minX || 1, rangeY = maxY - minY || 1;

  const toScreen = (x: number, y: number) => ({
    sx: ((x - minX) / rangeX) * GRAPH_W,
    sy: GRAPH_H - ((y - minY) / rangeY) * GRAPH_H,
  });

  const zeroY = toScreen(0, 0).sy;

  return (
    <View style={pgStyles.container}>
      <Typography variant="captionBold" color={data.color} style={pgStyles.label}>{data.label}</Typography>
      <View style={{ width: GRAPH_W, height: GRAPH_H, position: 'relative' }}>
        {/* Zero line */}
        <View style={[pgStyles.zeroLine, { top: zeroY }]} />
        {/* Line segments */}
        {data.points.map((pt, i) => {
          if (i === 0) return null;
          const prev = toScreen(data.points[i - 1][0], data.points[i - 1][1]);
          const curr = toScreen(pt[0], pt[1]);
          const dx = curr.sx - prev.sx;
          const dy = curr.sy - prev.sy;
          const len = Math.sqrt(dx * dx + dy * dy);
          const angle = Math.atan2(dy, dx) * (180 / Math.PI);
          return (
            <View key={i} style={{
              position: 'absolute', left: prev.sx, top: prev.sy - 1,
              width: len, height: 3, borderRadius: 1.5,
              backgroundColor: data.color,
              transformOrigin: 'left center',
              transform: [{ rotate: `${angle}deg` }],
            }} />
          );
        })}
        {/* Points */}
        {data.points.map((pt, i) => {
          const s = toScreen(pt[0], pt[1]);
          return <View key={`p${i}`} style={{
            position: 'absolute', left: s.sx - 3, top: s.sy - 3,
            width: 6, height: 6, borderRadius: 3, backgroundColor: data.color,
          }} />;
        })}
      </View>
      <View style={pgStyles.axisLabels}>
        <Typography variant="caption" color={colors.textTertiary}>Spot Price →</Typography>
      </View>
    </View>
  );
};

const pgStyles = StyleSheet.create({
  container: { alignItems: 'center', marginTop: 12, padding: 12, backgroundColor: '#0A1A10', borderRadius: 12 },
  label: { marginBottom: 8 },
  zeroLine: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: colors.textTertiary, opacity: 0.3 },
  axisLabels: { marginTop: 6 },
});

const parseMarkdownTable = (text: string): { headers: string[]; rows: string[][] } | null => {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.startsWith('|'));
  if (lines.length < 3) return null;
  const parse = (line: string) => line.split('|').slice(1, -1).map(c => c.trim());
  const headers = parse(lines[0]);
  if (lines[1].replace(/[\s|:-]/g, '').length > 0) return null;
  const rows = lines.slice(2).map(parse);
  return { headers, rows };
};

const StyledTable: React.FC<{ headers: string[]; rows: string[][] }> = ({ headers, rows }) => {
  const getCellColor = (val: string) => {
    const v = val.trim();
    if (v === '+') return '#4ECDC4';
    if (v === '-') return '#FF6B6B';
    if (v === '?') return '#FFA500';
    return colors.text;
  };

  return (
    <View style={tblStyles.container}>
      <View style={tblStyles.headerRow}>
        {headers.map((h, i) => (
          <View key={i} style={[tblStyles.cell, tblStyles.headerCell, i === 0 && tblStyles.firstCol]}>
            <Typography variant="captionBold" color={colors.primary} style={{ fontSize: 11 }}>{h}</Typography>
          </View>
        ))}
      </View>
      {rows.map((row, ri) => (
        <View key={ri} style={[tblStyles.row, ri % 2 === 0 && tblStyles.rowAlt]}>
          {row.map((cell, ci) => (
            <View key={ci} style={[tblStyles.cell, ci === 0 && tblStyles.firstCol]}>
              <Typography
                variant={ci === 0 ? 'captionBold' : 'caption'}
                color={ci === 0 ? colors.text : getCellColor(cell)}
                style={ci > 0 ? { textAlign: 'center', fontWeight: '700', fontSize: 14 } : { fontSize: 11 }}
              >
                {cell}
              </Typography>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
};

const tblStyles = StyleSheet.create({
  container: { borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: colors.border, marginVertical: 8 },
  headerRow: { flexDirection: 'row', backgroundColor: colors.primary + '20', borderBottomWidth: 2, borderBottomColor: colors.primary + '40' },
  headerCell: { paddingVertical: 10 },
  row: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border + '40' },
  rowAlt: { backgroundColor: '#0A1A10' },
  cell: { flex: 1, paddingHorizontal: 8, paddingVertical: 10, justifyContent: 'center', alignItems: 'center' },
  firstCol: { flex: 2, alignItems: 'flex-start', paddingLeft: 12 },
});

const renderAnswerContent = (text: string) => {
  const lines = text.split('\n');
  const blocks: { type: 'text' | 'table'; content: string }[] = [];
  let current: { type: 'text' | 'table'; lines: string[] } = { type: 'text', lines: [] };

  for (const line of lines) {
    const isTableLine = line.trim().startsWith('|') && line.trim().endsWith('|');
    if (isTableLine) {
      if (current.type !== 'table') {
        if (current.lines.length) blocks.push({ type: 'text', content: current.lines.join('\n') });
        current = { type: 'table', lines: [] };
      }
      current.lines.push(line);
    } else {
      if (current.type !== 'text') {
        if (current.lines.length) blocks.push({ type: 'table', content: current.lines.join('\n') });
        current = { type: 'text', lines: [] };
      }
      current.lines.push(line);
    }
  }
  if (current.lines.length) blocks.push({ type: current.type, content: current.lines.join('\n') });

  return blocks.map((block, i) => {
    if (block.type === 'table') {
      const parsed = parseMarkdownTable(block.content);
      if (parsed) return <StyledTable key={i} headers={parsed.headers} rows={parsed.rows} />;
    }
    const trimmed = block.content.trim();
    if (!trimmed) return null;
    return (
      <Typography key={i} variant="body" color={colors.text} style={{ lineHeight: 24 }}>
        {trimmed}
      </Typography>
    );
  });
};

export const FlashcardViewerScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ScreenRouteProp>();
  const { deckId, deckTitle } = route.params;
  const { user } = useAuth();

  const [tags, setTags] = useState<FlashcardTag[]>([]);
  const [allCards, setAllCards] = useState<Flashcard[]>([]);
  const [filteredCards, setFilteredCards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [progress, setProgress] = useState<Record<string, ProgressStatus>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedTag) {
      setFilteredCards(allCards.filter((c) => c.tag_id === selectedTag));
    } else {
      setFilteredCards(allCards);
    }
    setCurrentIndex(0);
    setShowAnswer(false);
  }, [selectedTag, allCards]);

  const fetchData = async () => {
    try {
      const [tagsRes, cardsRes, progressRes] = await Promise.all([
        supabase
          .from('flashcard_tags')
          .select('id, name')
          .eq('deck_id', deckId)
          .order('order_index', { ascending: true }),
        supabase
          .from('flashcards')
          .select('id, question, hint, answer, formulas, graph_type, tag_id, order_index')
          .eq('deck_id', deckId)
          .order('order_index', { ascending: true }),
        user
          ? supabase
              .from('flashcard_progress')
              .select('flashcard_id, status')
              .eq('user_id', user.id)
          : Promise.resolve({ data: [], error: null }),
      ]);

      if (tagsRes.data) setTags(tagsRes.data);
      if (cardsRes.data) {
        const cards = cardsRes.data.map((c: any) => ({
          ...c,
          formulas: Array.isArray(c.formulas) ? c.formulas : [],
        }));
        setAllCards(cards);
        setFilteredCards(cards);
      }
      if (progressRes.data) {
        const prog: Record<string, ProgressStatus> = {};
        for (const p of progressRes.data as any[]) {
          prog[p.flashcard_id] = p.status;
        }
        setProgress(prog);
      }
    } catch (err) {
      console.error('Error fetching flashcard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const currentCard = filteredCards[currentIndex];

  const knownCount = Object.values(progress).filter((s) => s === 'known').length;
  const toReviewCount = Object.values(progress).filter((s) => s === 'to_review').length;

  const goNext = useCallback(() => {
    if (currentIndex < filteredCards.length - 1) {
      setCurrentIndex((i) => i + 1);
      setShowAnswer(false);
    }
  }, [currentIndex, filteredCards.length]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
      setShowAnswer(false);
    }
  }, [currentIndex]);

  const markCard = async (status: ProgressStatus) => {
    if (!user || !currentCard) return;

    const newProgress = { ...progress, [currentCard.id]: status };
    setProgress(newProgress);

    try {
      const { error } = await supabase
        .from('flashcard_progress')
        .upsert(
          {
            user_id: user.id,
            flashcard_id: currentCard.id,
            status,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,flashcard_id' }
        );

      if (error) console.error('Error saving progress:', error);
    } catch (err) {
      console.error('Exception saving progress:', err);
    }

    goNext();
  };

  const getTagCardCount = (tagId: string) => {
    return allCards.filter((c) => c.tag_id === tagId).length;
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Typography variant="bodyBold" color={colors.primary}>← Back</Typography>
        </TouchableOpacity>
        <Typography variant="captionBold" color={colors.textSecondary} numberOfLines={1} style={{ flex: 1, textAlign: 'center' }}>
          {deckTitle}
        </Typography>
        <View style={styles.counters}>
          <View style={[styles.counterBadge, { backgroundColor: colors.correct + '30' }]}>
            <Typography variant="captionBold" color={colors.correct}>
              {knownCount}
            </Typography>
            <Typography variant="caption" color={colors.correct} style={{ fontSize: 9 }}>Sus</Typography>
          </View>
          <View style={[styles.counterBadge, { backgroundColor: colors.incorrect + '30' }]}>
            <Typography variant="captionBold" color={colors.incorrect}>
              {toReviewCount}
            </Typography>
            <Typography variant="caption" color={colors.incorrect} style={{ fontSize: 9 }}>Review</Typography>
          </View>
          <View style={[styles.counterBadge, { backgroundColor: colors.primary + '30' }]}>
            <Typography variant="captionBold" color={colors.primary}>
              {allCards.length}
            </Typography>
            <Typography variant="caption" color={colors.primary} style={{ fontSize: 9 }}>Total</Typography>
          </View>
        </View>
      </View>

      {/* Tag filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tagBar} contentContainerStyle={styles.tagBarContent}>
        <TouchableOpacity
          style={[styles.tagPill, !selectedTag && styles.tagPillActive]}
          onPress={() => setSelectedTag(null)}
        >
          <Typography
            variant="captionBold"
            color={!selectedTag ? colors.background : colors.textSecondary}
          >
            All ({allCards.length})
          </Typography>
        </TouchableOpacity>
        {tags.map((tag) => (
          <TouchableOpacity
            key={tag.id}
            style={[styles.tagPill, selectedTag === tag.id && styles.tagPillActive]}
            onPress={() => setSelectedTag(selectedTag === tag.id ? null : tag.id)}
          >
            <Typography
              variant="captionBold"
              color={selectedTag === tag.id ? colors.background : colors.textSecondary}
            >
              {tag.name} ({getTagCardCount(tag.id)})
            </Typography>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Progress dots */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dotsBar} contentContainerStyle={styles.dotsContent}>
        {filteredCards.map((_, i) => {
          const cardProgress = progress[filteredCards[i]?.id];
          let dotColor = colors.textTertiary;
          if (i === currentIndex) dotColor = colors.primary;
          else if (cardProgress === 'known') dotColor = colors.correct;
          else if (cardProgress === 'to_review') dotColor = colors.incorrect;

          return (
            <TouchableOpacity key={i} onPress={() => { setCurrentIndex(i); setShowAnswer(false); }}>
              <View style={[styles.dot, { backgroundColor: dotColor }]} />
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Card */}
      {filteredCards.length === 0 ? (
        <View style={styles.center}>
          <Typography variant="body" color={colors.textSecondary}>
            No cards in this category
          </Typography>
        </View>
      ) : (
        <ScrollView
          style={styles.cardContainer}
          contentContainerStyle={styles.cardContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.card, showAnswer && styles.cardAnswer]}>
            {!showAnswer ? (
              <>
                {/* Question side */}
                {currentCard && tags.find((t) => t.id === currentCard.tag_id) && (
                  <View style={styles.tagLabel}>
                    <Typography variant="captionBold" color={colors.primary}>
                      {tags.find((t) => t.id === currentCard.tag_id)?.name}
                    </Typography>
                  </View>
                )}
                <Typography variant="h3" color={colors.text} style={styles.questionText}>
                  {currentCard?.question}
                </Typography>

                {currentCard?.hint && (
                  <Typography variant="caption" color={colors.textTertiary} style={styles.hintText}>
                    💡 {currentCard.hint}
                  </Typography>
                )}

                <TouchableOpacity
                  style={styles.revealButton}
                  onPress={() => setShowAnswer(true)}
                  activeOpacity={0.7}
                >
                  <Typography variant="captionBold" color={colors.primary}>
                    👆 Tap to reveal answer
                  </Typography>
                </TouchableOpacity>
              </>
            ) : (
              <>
                {/* Answer side */}
                <View style={styles.answerHeader}>
                  <Typography variant="captionBold" color={colors.correct}>
                    ✅ ANSWER
                  </Typography>
                </View>

                <View style={styles.answerContent}>
                  {currentCard?.answer && renderAnswerContent(currentCard.answer)}
                </View>

                {currentCard?.formulas && currentCard.formulas.length > 0 && (
                  <View style={styles.formulasContainer}>
                    {currentCard.formulas.map((formula: string, i: number) => (
                      <View key={i} style={styles.formulaRow}>
                        <Typography variant="bodyBold" color={colors.text} style={styles.formulaText}>
                          {formula}
                        </Typography>
                      </View>
                    ))}
                  </View>
                )}

                {/* Payoff graph */}
                {currentCard?.graph_type && (
                  <PayoffGraph graphType={currentCard.graph_type} />
                )}

                {/* Mark buttons */}
                <View style={styles.markButtons}>
                  <TouchableOpacity
                    style={[styles.markButton, styles.markKnown]}
                    onPress={() => markCard('known')}
                    activeOpacity={0.7}
                  >
                    <Typography variant="bodyBold" color={colors.correct}>✓ Sus</Typography>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.markButton, styles.markReview]}
                    onPress={() => markCard('to_review')}
                    activeOpacity={0.7}
                  >
                    <Typography variant="bodyBold" color={colors.incorrect}>✗ À revoir</Typography>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </ScrollView>
      )}

      {/* Navigation */}
      {filteredCards.length > 0 && (
        <View style={styles.navBar}>
          <TouchableOpacity
            style={[styles.navButton, currentIndex === 0 && styles.navButtonDisabled]}
            onPress={goPrev}
            disabled={currentIndex === 0}
          >
            <Typography variant="bodyBold" color={currentIndex === 0 ? colors.textTertiary : colors.primary}>
              ← Précédent
            </Typography>
          </TouchableOpacity>

          <Typography variant="bodyBold" color={colors.primary}>
            {currentIndex + 1} / {filteredCards.length}
          </Typography>

          <TouchableOpacity
            style={[styles.navButton, currentIndex >= filteredCards.length - 1 && styles.navButtonDisabled]}
            onPress={goNext}
            disabled={currentIndex >= filteredCards.length - 1}
          >
            <Typography variant="bodyBold" color={currentIndex >= filteredCards.length - 1 ? colors.textTertiary : colors.primary}>
              Suivant →
            </Typography>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 8,
  },
  counters: {
    flexDirection: 'row',
    gap: 6,
  },
  counterBadge: {
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    minWidth: 38,
  },
  // Tags
  tagBar: {
    maxHeight: 44,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tagBarContent: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    flexDirection: 'row',
  },
  tagPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  // Dots
  dotsBar: {
    maxHeight: 24,
  },
  dotsContent: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    gap: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  // Card
  cardContainer: {
    flex: 1,
  },
  cardContent: {
    padding: 20,
    flexGrow: 1,
  },
  card: {
    backgroundColor: colors.surfaceLight,
    borderRadius: 20,
    padding: 24,
    minHeight: 280,
    borderWidth: 2,
    borderColor: colors.border,
    gap: 16,
  },
  cardAnswer: {
    backgroundColor: '#0D2818',
    borderColor: colors.correct + '40',
  },
  tagLabel: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primary + '20',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  questionText: {
    lineHeight: 28,
  },
  hintText: {
    fontStyle: 'italic',
    lineHeight: 20,
  },
  revealButton: {
    marginTop: 'auto',
    paddingTop: 12,
  },
  answerHeader: {
    marginBottom: 4,
  },
  answerContent: {
    gap: 8,
  },
  formulasContainer: {
    gap: 8,
    marginTop: 8,
  },
  formulaRow: {
    backgroundColor: '#0A1A10',
    borderRadius: 8,
    padding: 12,
  },
  formulaText: {
    fontFamily: 'monospace',
    fontSize: 15,
  },
  markButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  markButton: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
  },
  markKnown: {
    borderColor: colors.correct,
    backgroundColor: colors.correct + '15',
  },
  markReview: {
    borderColor: colors.incorrect,
    backgroundColor: colors.incorrect + '15',
  },
  // Navigation
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  navButton: {
    padding: 8,
  },
  navButtonDisabled: {
    opacity: 0.5,
  },
});
