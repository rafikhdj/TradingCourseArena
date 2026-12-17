import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { TrainingStackParamList } from '../../navigation/types';
import { Typography } from '../../components/Typography';
import { colors } from '../../theme/colors';
import { supabase } from '../../services/supabaseClient';

type NavigationProp = NativeStackNavigationProp<TrainingStackParamList, 'FlashcardDecks'>;
type ScreenRouteProp = RouteProp<TrainingStackParamList, 'FlashcardDecks'>;

interface Deck {
  id: string;
  title: string;
  description: string | null;
  icon_emoji: string;
  card_count?: number;
}

export const FlashcardDecksScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ScreenRouteProp>();
  const { topic } = route.params;

  const [decks, setDecks] = useState<Deck[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDecks();
  }, []);

  const fetchDecks = async () => {
    try {
      const { data: deckData, error } = await supabase
        .from('flashcard_decks')
        .select('*')
        .eq('topic', topic)
        .order('order_index', { ascending: true });

      if (error) {
        console.error('Error fetching decks:', error);
        setLoading(false);
        return;
      }

      const decksWithCounts: Deck[] = [];
      for (const deck of deckData || []) {
        const { count } = await supabase
          .from('flashcards')
          .select('*', { count: 'exact', head: true })
          .eq('deck_id', deck.id);

        decksWithCounts.push({
          ...deck,
          card_count: count || 0,
        });
      }

      setDecks(decksWithCounts);
    } catch (err) {
      console.error('Exception fetching decks:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Typography variant="bodyBold" color={colors.primary}>← Back</Typography>
        </TouchableOpacity>
        <Typography variant="bodyBold" color={colors.textSecondary}>Flashcards</Typography>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Typography variant="h2" color={colors.primary} style={styles.title}>
          Choose a Deck
        </Typography>

        {loading ? (
          <ActivityIndicator color={colors.primary} size="large" style={{ marginTop: 40 }} />
        ) : decks.length === 0 ? (
          <View style={styles.emptyState}>
            <Typography variant="h2" style={styles.emptyIcon}>📭</Typography>
            <Typography variant="body" color={colors.textSecondary} style={styles.emptyText}>
              No flashcard decks available yet. Check back soon!
            </Typography>
          </View>
        ) : (
          <View style={styles.deckList}>
            {decks.map((deck) => (
              <TouchableOpacity
                key={deck.id}
                style={styles.deckCard}
                onPress={() => navigation.navigate('FlashcardViewer', { deckId: deck.id, deckTitle: deck.title })}
                activeOpacity={0.7}
              >
                <View style={styles.deckIcon}>
                  <Typography variant="h2">{deck.icon_emoji}</Typography>
                </View>
                <View style={styles.deckInfo}>
                  <Typography variant="bodyBold" color={colors.text}>
                    {deck.title}
                  </Typography>
                  {deck.description && (
                    <Typography variant="caption" color={colors.textSecondary} numberOfLines={2}>
                      {deck.description}
                    </Typography>
                  )}
                  <Typography variant="captionBold" color={colors.primary}>
                    {deck.card_count} cards
                  </Typography>
                </View>
                <Typography variant="bodyBold" color={colors.primary}>→</Typography>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  content: {
    padding: 24,
    paddingBottom: 100,
  },
  title: {
    marginBottom: 24,
  },
  deckList: {
    gap: 16,
  },
  deckCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceLight,
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.border,
    gap: 14,
  },
  deckIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deckInfo: {
    flex: 1,
    gap: 4,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 60,
    gap: 16,
  },
  emptyIcon: {
    marginBottom: 8,
  },
  emptyText: {
    textAlign: 'center',
    lineHeight: 22,
  },
});
