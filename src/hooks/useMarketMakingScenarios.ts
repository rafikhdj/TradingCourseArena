import { useState, useEffect } from "react";
import { supabase } from "../services/supabaseClient";
import type { MarketMakingScenario } from "../types";
import catalog from "../data/marketMakingCatalog.json";

const bundled = catalog as MarketMakingScenario[];
export const useMarketMakingScenarios = (category?: "fact" | "guesstimate") => {
  const [scenarios, setScenarios] = useState<MarketMakingScenario[]>(bundled);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    async function fetchScenarios() {
      setLoading(true);
      try {
        // Paginate beyond Supabase's default row limit as the catalog grows.
        const remote: MarketMakingScenario[] = [];
        for (let offset = 0; ; offset += 500) {
          const { data, error: failure } = await supabase
            .from("market_making_scenarios")
            .select("*")
            .order("id")
            .range(offset, offset + 499);
          if (failure) throw failure;
          remote.push(...(data ?? []));
          if (!data || data.length < 500) break;
        }
        // Stable IDs avoid duplicates after seed installation; server edits win.
        const merged = new Map(bundled.map((s) => [s.id, s]));
        remote.forEach((s) => merged.set(s.id, s));
        if (active) {
          setScenarios(
            [...merged.values()].sort((a, b) => a.title.localeCompare(b.title)),
          );
          setError(null);
        }
      } catch {
        if (active) {
          setScenarios(bundled);
          setError(
            "Server catalog unavailable. Showing the integrated practice catalog.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchScenarios();
    return () => {
      active = false;
    };
  }, []);
  return {
    scenarios: category
      ? scenarios.filter((s) => s.category === category)
      : scenarios,
    loading,
    error,
  };
};
