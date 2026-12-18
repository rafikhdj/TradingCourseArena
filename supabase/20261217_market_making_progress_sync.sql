-- Apply after 20261217_market_making_improvements.sql.
-- Adds timestamp-aware sync RPCs; old clients/functions remain compatible.
BEGIN;
CREATE OR REPLACE FUNCTION public.sync_market_making_completion(
 p_scenario_id uuid,p_attempt_id text,p_completed_at timestamptz
) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE uid uuid:=auth.uid(); inserted integer; event_at timestamptz:=LEAST(p_completed_at,now());
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
 IF p_completed_at IS NULL THEN RAISE EXCEPTION 'Completion time required'; END IF;
 INSERT INTO public.market_making_completions(user_id,attempt_id,scenario_id,completed_at)
 VALUES(uid,p_attempt_id,p_scenario_id,event_at) ON CONFLICT(user_id,attempt_id) DO NOTHING;
 GET DIAGNOSTICS inserted=ROW_COUNT;
 IF inserted=0 THEN
  IF NOT EXISTS(SELECT 1 FROM public.market_making_completions WHERE user_id=uid AND attempt_id=p_attempt_id AND scenario_id=p_scenario_id) THEN RAISE EXCEPTION 'Attempt already belongs to another scenario'; END IF;
  RETURN;
 END IF;
 INSERT INTO public.market_making_progress(user_id,scenario_id,completed,attempts,last_completed_at)
 VALUES(uid,p_scenario_id,true,1,event_at)
 ON CONFLICT(user_id,scenario_id) DO UPDATE SET completed=true,
 attempts=public.market_making_progress.attempts+1,
 last_completed_at=GREATEST(public.market_making_progress.last_completed_at,event_at);
END $fn$;
CREATE OR REPLACE FUNCTION public.sync_market_making_mark(
 p_scenario_id uuid,p_completed boolean,p_marked_at timestamptz
) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE uid uuid:=auth.uid(); event_at timestamptz:=LEAST(p_marked_at,now());
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
 IF p_completed IS NULL OR p_marked_at IS NULL THEN RAISE EXCEPTION 'Status and time required'; END IF;
 INSERT INTO public.market_making_progress(user_id,scenario_id,completed,last_completed_at)
 VALUES(uid,p_scenario_id,p_completed,CASE WHEN p_completed THEN event_at END)
 ON CONFLICT(user_id,scenario_id) DO UPDATE SET completed=p_completed,
 last_completed_at=CASE WHEN p_completed THEN GREATEST(public.market_making_progress.last_completed_at,event_at) ELSE public.market_making_progress.last_completed_at END;
END $fn$;
REVOKE ALL ON FUNCTION public.sync_market_making_completion(uuid,text,timestamptz),public.sync_market_making_mark(uuid,boolean,timestamptz) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.sync_market_making_completion(uuid,text,timestamptz),public.sync_market_making_mark(uuid,boolean,timestamptz) TO authenticated;
COMMIT;
