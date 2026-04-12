import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../services/supabaseClient';
import { useAuth } from './useAuth';
import { Topic } from '../types';

export interface QuestionProgressEntry {
  question_id: string;
  is_completed: boolean;
  is_saved: boolean;
}

// Map of question_id → progress entry
export type QuestionProgressMap = Record<string, QuestionProgressEntry>;

export const useQuestionProgress = (topic: Topic) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: progressMap = {}, isLoading } = useQuery<QuestionProgressMap>({
    queryKey: ['questionProgress', user?.id, topic],
    queryFn: async () => {
      if (!user) return {};
      const { data, error } = await supabase
        .from('question_progress')
        .select('question_id, is_completed, is_saved')
        .eq('user_id', user.id)
        .eq('topic', topic);
      if (error) throw error;
      const map: QuestionProgressMap = {};
      for (const row of data ?? []) {
        map[row.question_id] = {
          question_id: row.question_id,
          is_completed: row.is_completed,
          is_saved: row.is_saved,
        };
      }
      return map;
    },
    enabled: !!user,
    staleTime: 0,
  });

  const upsertMutation = useMutation({
    mutationFn: async (payload: {
      question_id: string;
      is_completed?: boolean;
      is_saved?: boolean;
    }) => {
      if (!user) return;
      const current = progressMap[payload.question_id] ?? {
        is_completed: false,
        is_saved: false,
      };
      const { error } = await supabase.from('question_progress').upsert(
        {
          user_id: user.id,
          topic,
          question_id: payload.question_id,
          is_completed:
            payload.is_completed !== undefined
              ? payload.is_completed
              : current.is_completed,
          is_saved:
            payload.is_saved !== undefined
              ? payload.is_saved
              : current.is_saved,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,question_id' }
      );
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['questionProgress', user?.id, topic],
      });
    },
  });

  const toggleCompleted = (questionId: string) => {
    const current = progressMap[questionId];
    upsertMutation.mutate({
      question_id: questionId,
      is_completed: !current?.is_completed,
    });
  };

  const toggleSaved = (questionId: string) => {
    const current = progressMap[questionId];
    upsertMutation.mutate({
      question_id: questionId,
      is_saved: !current?.is_saved,
    });
  };

  return { progressMap, isLoading, toggleCompleted, toggleSaved };
};
