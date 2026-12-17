import type { MarketMakingScenario } from "../types";
import catalog from "../data/marketMakingCatalog.json";
import legacy from "../data/marketMakingLegacyHints.json";

const integrated = new Map<string, MarketMakingScenario>(
  catalog.map((s) => [s.id, s as MarketMakingScenario]),
);
const legacySteps = new Map(legacy.map((s) => [s.id, s.hint_steps]));
const clean = (steps: unknown): string[] =>
  Array.isArray(steps)
    ? steps.filter(
        (step): step is string => typeof step === "string" && !!step.trim(),
      )
    : [];

export function marketHintSteps(
  scenario: Pick<MarketMakingScenario, "id" | "hint" | "hint_steps">,
): string[] {
  const savedSteps = clean(scenario.hint_steps);
  if (savedSteps.length) return savedSteps;
  const bundled = integrated.get(scenario.id);
  // Preserve editor-authored server hints, but enrich the original generic seed text.
  const hint = scenario.hint?.trim();
  if (hint && hint !== bundled?.hint?.trim()) return [hint];
  const steps = clean(bundled?.hint_steps);
  if (steps.length) return steps;
  if (hint) return [hint];
  if (bundled?.hint?.trim()) return [bundled.hint];
  return legacySteps.get(scenario.id) ?? [];
}
