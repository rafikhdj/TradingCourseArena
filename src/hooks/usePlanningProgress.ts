import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../services/supabaseClient';
import { useAuth } from './useAuth';
import { DayType, PLANNING_BLOCKS } from '../utils/planningData';

export interface RevisionSession {
  id: string;
  user_id: string;
  date: string;
  day_type: DayType | null;
  completed_blocks: string[];
  zetamach_score: number | null;
  created_at: string;
}

const getLocalDateString = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const QUERY_KEY = (userId: string | undefined) =>
  ['planningProgress', userId, getLocalDateString()] as const;

export const usePlanningProgress = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const today = getLocalDateString();

  // ── GET today's session ──────────────────────────────────────────────────
  const { data: todaySession, isLoading } = useQuery<RevisionSession | null>({
    queryKey: QUERY_KEY(user?.id),
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from('revision_sessions')
        .select('*')
        .eq('user_id', user.id)
        .eq('date', today)
        .maybeSingle();

      if (error) throw error;
      return (data as RevisionSession) ?? null;
    },
    enabled: !!user,
    staleTime: 0,
  });

  // ── UPSERT helper — accepts the full resolved row ────────────────────────
  const upsertMutation = useMutation({
    mutationFn: async (row: {
      day_type: DayType | null;
      completed_blocks: string[];
      zetamach_score: number | null;
    }) => {
      if (!user) return;
      const { error } = await supabase
        .from('revision_sessions')
        .upsert(
          { user_id: user.id, date: today, ...row },
          { onConflict: 'user_id,date' }
        );
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['planningProgress', user?.id] });
    },
    onError: (err: any) => {
      console.error('[usePlanningProgress] upsert error:', JSON.stringify(err));
    },
  });

  // ── Public API — takes the optimistic local state as source of truth ─────
  /**
   * Call with the FULL current local state so the upsert is always consistent.
   */
  const persist = (
    day_type: DayType | null,
    completed_blocks: string[],
    zetamach_score: number | null
  ) => {
    upsertMutation.mutate({ day_type, completed_blocks, zetamach_score });
  };

  return {
    todaySession,
    isLoading,
    persist,
  };
};

// ── History hook — last N days ────────────────────────────────────────────────
export const usePlanningHistory = (days = 14) => {
  const { user } = useAuth();

  return useQuery<RevisionSession[]>({
    queryKey: ['planningHistory', user?.id, days],
    queryFn: async () => {
      if (!user) return [];
      const since = new Date();
      since.setDate(since.getDate() - days + 1);
      const sinceStr = `${since.getFullYear()}-${String(since.getMonth() + 1).padStart(2, '0')}-${String(since.getDate()).padStart(2, '0')}`;

      const { data, error } = await supabase
        .from('revision_sessions')
        .select('*')
        .eq('user_id', user.id)
        .gte('date', sinceStr)
        .order('date', { ascending: false });

      if (error) throw error;
      return (data ?? []) as RevisionSession[];
    },
    enabled: !!user,
    staleTime: 60_000,
  });
};
