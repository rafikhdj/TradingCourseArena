import { useQuery } from '@tanstack/react-query';
import { supabase } from '../services/supabaseClient';
import { useAuth } from './useAuth';
import Toast from 'react-native-toast-message';

export type TopicDoneMap = Record<string, boolean>;

export const getLocalDateString = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export const useTopicDailyProgress = () => {
  const { user } = useAuth();
  const today = getLocalDateString(new Date());

  return useQuery<TopicDoneMap>({
    queryKey: ['topicDailyProgress', user?.id, today],
    queryFn: async () => {
      if (!user) return {};

      const { data, error } = await supabase
        .from('topic_daily_completions')
        .select('topic')
        .eq('user_id', user.id)
        .eq('session_date', today);

      if (error) {
        console.error('[topicDailyProgress] query error:', error);
        return {};
      }

      const done: TopicDoneMap = {};
      (data || []).forEach((row: { topic: string }) => {
        done[row.topic] = true;
      });
      return done;
    },
    enabled: !!user,
    staleTime: 0,          // always re-fetch when invalidated or screen refocuses
    refetchOnWindowFocus: true,
  });
};

export const saveTopicCompletion = async (
  userId: string,
  topic: string,
  scorePct: number | null
): Promise<boolean> => {
  const today = getLocalDateString(new Date());
  const { error } = await supabase.from('topic_daily_completions').insert({
    user_id: userId,
    topic,
    score_pct: scorePct,
    session_date: today,
  });
  if (error) {
    console.error('[saveTopicCompletion] failed:', JSON.stringify(error));
    Toast.show({
      type: 'error',
      text1: 'Could not save progress',
      text2: error.message,
    });
    return false;
  }
  return true;
};
