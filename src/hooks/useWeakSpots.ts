import { useQuery } from '@tanstack/react-query';
import { supabase } from '../services/supabaseClient';
import { useAuth } from './useAuth';

export interface PairStat {
  a: number;
  b: number;
  attempts: number;
  avg_time_ms: number;
  accuracy: number; // 0-100
  weakness_score: number; // higher = weaker
}

export interface HeatmapCell {
  a: number;
  b: number;
  avg_time_ms: number | null;
  accuracy: number | null; // 0-100, null = no data
  attempts: number;
}

// ── Raw row returned from Supabase ──────────────────────────────────────────
interface RawRow {
  operand_a: number;
  operand_b: number;
  time_ms: number;
  is_correct: boolean;
}

const buildStats = (rows: RawRow[]): PairStat[] => {
  const map = new Map<string, { times: number[]; corrects: number; total: number }>();

  for (const r of rows) {
    if (r.operand_a == null || r.operand_b == null) continue;
    // Normalise pair so (7,8) and (8,7) are the same
    const [lo, hi] = r.operand_a <= r.operand_b
      ? [r.operand_a, r.operand_b]
      : [r.operand_b, r.operand_a];
    const key = `${lo}x${hi}`;
    if (!map.has(key)) map.set(key, { times: [], corrects: 0, total: 0 });
    const entry = map.get(key)!;
    entry.times.push(r.time_ms);
    entry.total++;
    if (r.is_correct) entry.corrects++;
  }

  const globalAvgTime =
    rows.length > 0
      ? rows.reduce((s, r) => s + r.time_ms, 0) / rows.length
      : 5000;

  const stats: PairStat[] = [];
  for (const [key, entry] of map) {
    const [a, b] = key.split('x').map(Number);
    const avg_time_ms = entry.times.reduce((s, t) => s + t, 0) / entry.times.length;
    const accuracy = (entry.corrects / entry.total) * 100;
    // weakness = slow relative to avg AND low accuracy
    const timeRatio = avg_time_ms / globalAvgTime;
    const errorRatio = 1 - accuracy / 100;
    const weakness_score = timeRatio * (1 + errorRatio);
    stats.push({ a, b, attempts: entry.total, avg_time_ms, accuracy, weakness_score });
  }

  return stats.sort((x, y) => y.weakness_score - x.weakness_score);
};

// ── Hook: top weak spots ────────────────────────────────────────────────────
export const useWeakSpots = (limit = 20) => {
  const { user } = useAuth();

  return useQuery<PairStat[]>({
    queryKey: ['weakSpots', user?.id, limit],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('mental_math_attempts')
        .select('operand_a, operand_b, time_ms, is_correct')
        .eq('user_id', user.id)
        .eq('operator', 'multiplication')
        .not('operand_a', 'is', null)
        .order('created_at', { ascending: false })
        .limit(500);

      if (error) throw error;
      const stats = buildStats((data ?? []) as RawRow[]);
      return stats.slice(0, limit);
    },
    enabled: !!user,
    staleTime: 60_000,
  });
};

// ── Hook: full heatmap data ─────────────────────────────────────────────────
export const useMultiplicationHeatmap = (minVal: number, maxVal: number) => {
  const { user } = useAuth();

  return useQuery<HeatmapCell[]>({
    queryKey: ['multHeatmap', user?.id, minVal, maxVal],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('mental_math_attempts')
        .select('operand_a, operand_b, time_ms, is_correct')
        .eq('user_id', user.id)
        .eq('operator', 'multiplication')
        .not('operand_a', 'is', null)
        .gte('operand_a', minVal)
        .lte('operand_a', maxVal)
        .gte('operand_b', minVal)
        .lte('operand_b', maxVal)
        .order('created_at', { ascending: false })
        .limit(2000);

      if (error) throw error;
      const rows = (data ?? []) as RawRow[];

      // Build map
      const map = new Map<string, { times: number[]; corrects: number }>();
      for (const r of rows) {
        if (r.operand_a < minVal || r.operand_a > maxVal) continue;
        if (r.operand_b < minVal || r.operand_b > maxVal) continue;
        const key = `${r.operand_a}x${r.operand_b}`;
        if (!map.has(key)) map.set(key, { times: [], corrects: 0 });
        const e = map.get(key)!;
        e.times.push(r.time_ms);
        if (r.is_correct) e.corrects++;
      }

      // Build full grid (every pair)
      const cells: HeatmapCell[] = [];
      for (let a = minVal; a <= maxVal; a++) {
        for (let b = minVal; b <= maxVal; b++) {
          const key = `${a}x${b}`;
          const e = map.get(key);
          if (e && e.times.length > 0) {
            const avg_time_ms = e.times.reduce((s, t) => s + t, 0) / e.times.length;
            cells.push({
              a, b,
              avg_time_ms,
              accuracy: (e.corrects / e.times.length) * 100,
              attempts: e.times.length,
            });
          } else {
            cells.push({ a, b, avg_time_ms: null, accuracy: null, attempts: 0 });
          }
        }
      }
      return cells;
    },
    enabled: !!user,
    staleTime: 60_000,
  });
};
