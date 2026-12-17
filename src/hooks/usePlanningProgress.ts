import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../services/supabaseClient';
import { useAuth } from './useAuth';
import { DayType } from '../utils/planningData';

export interface PlanningTask {
  id: string;
  template_id: string | null;
  name: string;
  color: string;
  time_minutes: number | null;
  done: boolean;
}

export interface RevisionSession {
  id: string;
  user_id: string;
  date: string;
  day_type: DayType | null;
  completed_blocks: string[];
  zetamach_score: number | null;
  tasks: PlanningTask[];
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
  const { data: todaySession, isLoading, refetch } = useQuery<RevisionSession | null>({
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
      tasks: PlanningTask[];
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
      // Invalidate + refetch so local state re-sync sees fresh data
      queryClient.invalidateQueries({ queryKey: ['planningProgress', user?.id] });
      queryClient.refetchQueries({ queryKey: QUERY_KEY(user?.id) });
    },
    onError: (err: any) => {
      console.error('[usePlanningProgress] upsert error:', JSON.stringify(err));
      // Show visible alert so the user knows saving failed
      const msg = err?.message ?? JSON.stringify(err);
      console.warn('[Planning] Save failed:', msg);
      // Import Toast if available, otherwise use Alert
      try {
        const Toast = require('react-native-toast-message').default;
        Toast.show({
          type: 'error',
          text1: 'Sauvegarde échouée',
          text2: msg.includes('tasks') ? 'Colonne "tasks" manquante — exécutez la migration SQL.' : msg,
        });
      } catch {
        // Toast not available, error already in console
      }
    },
  });

  // ── Public API ────────────────────────────────────────────────────────────

  const buildBestScore = (zetamach_score: number | null) => {
    const currentBest = todaySession?.zetamach_score ?? null;
    return zetamach_score !== null && currentBest !== null
      ? Math.max(zetamach_score, currentBest)
      : zetamach_score ?? currentBest;
  };

  /** Fire-and-forget persist (for checkbox toggles, time edits, deletes). */
  const persist = (
    day_type: DayType | null,
    completed_blocks: string[],
    zetamach_score: number | null,
    tasks: PlanningTask[]
  ) => {
    upsertMutation.mutate({
      day_type, completed_blocks,
      zetamach_score: buildBestScore(zetamach_score),
      tasks,
    });
  };

  /** Awaitable persist — use when you need to confirm the save before proceeding. */
  const persistAsync = async (
    day_type: DayType | null,
    completed_blocks: string[],
    zetamach_score: number | null,
    tasks: PlanningTask[]
  ) => {
    await upsertMutation.mutateAsync({
      day_type, completed_blocks,
      zetamach_score: buildBestScore(zetamach_score),
      tasks,
    });
  };

  return {
    todaySession,
    isLoading,
    isSaving: upsertMutation.isPending,
    persist,
    persistAsync,
    refetch,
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
