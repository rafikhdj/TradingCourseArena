import { supabase } from "./supabaseClient";
export async function recordMarketCompletion(
  scenarioId: string,
  attemptId: string,
  userId: string,
) {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || user?.id !== userId)
    throw Error("Your session changed. Sign in again to save this result.");
  const { error } = await supabase.rpc("record_market_making_completion", {
    p_scenario_id: scenarioId,
    p_attempt_id: attemptId,
  });
  if (error) throw error;
}
