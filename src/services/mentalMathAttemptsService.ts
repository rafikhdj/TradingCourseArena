import { supabase } from './supabaseClient';
import { MentalMathStatRow } from '../types';

export interface MentalMathAttemptRaw {
  id: string;
  question_type: string;
  operator: string;
  has_gap: boolean;
  time_ms: number;
  is_correct: boolean;
  created_at: string;
  session_id: string | null;
}

/**
 * Get aggregated stats by type/operator/gap
 * Try RPC first, fallback to client-side aggregation
 */
export const getMentalMathStats = async (
  userId: string
): Promise<{ data: MentalMathStatRow[] | null; error: Error | null }> => {
  try {
    const { data: rpcData, error: rpcError } = await supabase.rpc('get_mental_math_stats', {
      user_id_param: userId,
    });

    if (!rpcError && rpcData) {
      return {
        data: (rpcData as any[]).map((row) => ({
          type: row.question_type as any,
          operator: row.operator as any,
          has_gap: row.has_gap,
          mult_size: row.mult_size ?? null,
          user_avg_time: Number(row.user_avg_time),
          user_avg_correct_pct: Number(row.user_avg_correct_pct),
          attempt_count: Number(row.attempt_count),
          platform_avg_time: 0,
          platform_avg_correct_pct: 0,
          user_percent_rank: 0,
        })),
        error: null,
      };
    }

    // Fallback: fetch raw attempts and aggregate client-side
    console.log('RPC failed, aggregating client-side:', rpcError);
    const { data: rawData, error: queryError } = await supabase
      .from('mental_math_attempts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (queryError) {
      return { data: null, error: queryError };
    }

    const rows = rawData as MentalMathAttemptRaw[];
    const grouped = new Map<string, MentalMathAttemptRaw[]>();

    for (const row of rows) {
      const key = `${row.question_type}|${row.operator}|${row.has_gap}|${(row as any).mult_size ?? ''}`;
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key)!.push(row);
    }

    const stats: MentalMathStatRow[] = [];
    for (const [, group] of grouped) {
      const sample = group[0];
      const totalCount = group.length;
      const correctCount = group.filter((g) => g.is_correct).length;
      const avgTimeMs = group.reduce((sum, g) => sum + g.time_ms, 0) / totalCount;

      stats.push({
        type: sample.question_type as any,
        operator: sample.operator as any,
        has_gap: sample.has_gap,
        mult_size: (sample as any).mult_size ?? null,
        user_avg_time: avgTimeMs / 1000,
        user_avg_correct_pct: totalCount > 0 ? (correctCount / totalCount) * 100 : 0,
        attempt_count: totalCount,
        platform_avg_time: 0,
        platform_avg_correct_pct: 0,
        user_percent_rank: 0,
      });
    }

    return { data: stats, error: null };
  } catch (err) {
    console.error('Exception fetching mental math stats:', err);
    return { data: null, error: err as Error };
  }
};

/**
 * Get raw attempts for graph data (score per session over time)
 */
export const getMentalMathAttemptsBySession = async (
  userId: string
): Promise<{ data: { sessionId: string; createdAt: string; total: number; correct: number }[] | null; error: Error | null }> => {
  try {
    const { data, error } = await supabase
      .from('mental_math_attempts')
      .select('session_id, is_correct, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (error) return { data: null, error };

    const rows = data as { session_id: string | null; is_correct: boolean; created_at: string }[];
    const sessionMap = new Map<string, { total: number; correct: number; createdAt: string }>();

    for (const row of rows) {
      const sid = row.session_id || 'unknown';
      if (!sessionMap.has(sid)) {
        sessionMap.set(sid, { total: 0, correct: 0, createdAt: row.created_at });
      }
      const entry = sessionMap.get(sid)!;
      entry.total++;
      if (row.is_correct) entry.correct++;
    }

    const result = Array.from(sessionMap.entries()).map(([sessionId, val]) => ({
      sessionId,
      createdAt: val.createdAt,
      total: val.total,
      correct: val.correct,
    }));

    return { data: result, error: null };
  } catch (err) {
    return { data: null, error: err as Error };
  }
};
