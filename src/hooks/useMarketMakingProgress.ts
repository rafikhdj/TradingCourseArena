import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./useAuth";
import { supabase } from "../services/supabaseClient";
import type { Completion } from "../services/marketMakingModel";
export function useMarketMakingProgress() {
  const { user } = useAuth();
  const client = useQueryClient();
  const key = ["marketMakingProgress", user?.id];
  const query = useQuery({
    queryKey: key,
    enabled: !!user,
    queryFn: async () => {
      const rows: Completion[] = [];
      for (let offset = 0; ; offset += 500) {
        const { data, error } = await supabase
          .from("market_making_progress")
          .select("*")
          .eq("user_id", user!.id)
          .order("scenario_id")
          .range(offset, offset + 499);
        if (error) throw error;
        rows.push(...(data ?? []));
        if (!data || data.length < 500) break;
      }
      return Object.fromEntries(rows.map((p) => [p.scenario_id, p])) as Record<
        string,
        Completion
      >;
    },
  });
  const mark = useMutation({
    mutationFn: async ({
      id,
      completed,
    }: {
      id: string;
      completed: boolean;
    }) => {
      if (!user) throw Error("Sign in to save progress.");
      const { error } = await supabase.rpc("set_market_making_completion", {
        p_scenario_id: id,
        p_completed: completed,
      });
      if (error) throw error;
    },
    onSuccess: () => client.invalidateQueries({ queryKey: key }),
  });
  return { ...query, progress: query.data ?? {}, mark };
}
