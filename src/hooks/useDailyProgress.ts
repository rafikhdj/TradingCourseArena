import { useQuery } from '@tanstack/react-query';
import { supabase } from '../services/supabaseClient';
import { useAuth } from './useAuth';

interface DailySession {
  id: string;
  total_questions: number;
  correct_answers: number;
  total_time_ms: number;
  topic_breakdown: Record<string, { correct: number; total: number }>;
  created_at: string;
}

interface DailyProgress {
  completedToday: boolean;
  todaySessions: DailySession[];
  todayBest: DailySession | null;
  streak: number;
  totalSessions: number;
}

const getLocalDateString = (date: Date): string => {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

export const useDailyProgress = () => {
  const { user } = useAuth();

  return useQuery<DailyProgress>({
    queryKey: ['dailyProgress', user?.id],
    queryFn: async () => {
      if (!user) {
        return { completedToday: false, todaySessions: [], todayBest: null, streak: 0, totalSessions: 0 };
      }

      const { data, error } = await supabase
        .from('daily_sessions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;

      const sessions = (data || []) as DailySession[];
      const totalSessions = sessions.length;

      const today = getLocalDateString(new Date());
      const todaySessions = sessions.filter(s => {
        const sessionDate = getLocalDateString(new Date(s.created_at));
        return sessionDate === today;
      });

      const completedToday = todaySessions.length > 0;

      let todayBest: DailySession | null = null;
      if (todaySessions.length > 0) {
        todayBest = todaySessions.reduce((best, s) => {
          const bestPct = best.total_questions > 0 ? best.correct_answers / best.total_questions : 0;
          const sPct = s.total_questions > 0 ? s.correct_answers / s.total_questions : 0;
          return sPct > bestPct ? s : best;
        });
      }

      // Calculate streak: count consecutive days (going backwards from today)
      const uniqueDays = new Set<string>();
      sessions.forEach(s => {
        uniqueDays.add(getLocalDateString(new Date(s.created_at)));
      });

      let streak = 0;
      const d = new Date();
      // If today not completed, start checking from yesterday
      if (!uniqueDays.has(getLocalDateString(d))) {
        d.setDate(d.getDate() - 1);
      }

      while (uniqueDays.has(getLocalDateString(d))) {
        streak++;
        d.setDate(d.getDate() - 1);
      }

      return { completedToday, todaySessions, todayBest, streak, totalSessions };
    },
    enabled: !!user,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
};
