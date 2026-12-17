-- Additive, rerunnable schema. Apply before the separately generated seed.
BEGIN;
ALTER TABLE public.market_making_scenarios
 ADD COLUMN IF NOT EXISTS hint text,
 ADD COLUMN IF NOT EXISTS hint_steps text[],
 ADD COLUMN IF NOT EXISTS explanation text,
 ADD COLUMN IF NOT EXISTS difficulty integer CHECK (difficulty BETWEEN 1 AND 5),
 ADD COLUMN IF NOT EXISTS subject text,
 ADD COLUMN IF NOT EXISTS source_url text,
 ADD COLUMN IF NOT EXISTS reference_date date;
CREATE TABLE IF NOT EXISTS public.market_making_progress (
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 scenario_id uuid NOT NULL REFERENCES public.market_making_scenarios(id) ON DELETE CASCADE,
 completed boolean NOT NULL DEFAULT false,
 attempts integer NOT NULL DEFAULT 0 CHECK (attempts>=0),
 last_completed_at timestamptz,
 PRIMARY KEY(user_id,scenario_id)
);
CREATE TABLE IF NOT EXISTS public.market_making_completions (
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 attempt_id text NOT NULL CHECK (length(attempt_id) BETWEEN 6 AND 128),
 scenario_id uuid NOT NULL REFERENCES public.market_making_scenarios(id) ON DELETE CASCADE,
 completed_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,attempt_id)
);
ALTER TABLE public.market_making_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_making_completions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Read own market progress" ON public.market_making_progress;
CREATE POLICY "Read own market progress" ON public.market_making_progress FOR SELECT TO authenticated USING(user_id=auth.uid());
DROP POLICY IF EXISTS "Read own market completions" ON public.market_making_completions;
CREATE POLICY "Read own market completions" ON public.market_making_completions FOR SELECT TO authenticated USING(user_id=auth.uid());
REVOKE ALL ON public.market_making_progress,public.market_making_completions FROM anon,authenticated;
GRANT SELECT ON public.market_making_progress,public.market_making_completions TO authenticated;
CREATE OR REPLACE FUNCTION public.record_market_making_completion(p_scenario_id uuid,p_attempt_id text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE uid uuid:=auth.uid(); inserted integer;
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
 INSERT INTO public.market_making_completions(user_id,attempt_id,scenario_id)
 VALUES(uid,p_attempt_id,p_scenario_id) ON CONFLICT(user_id,attempt_id) DO NOTHING;
 GET DIAGNOSTICS inserted=ROW_COUNT;
 IF inserted=0 THEN
  IF NOT EXISTS(SELECT 1 FROM public.market_making_completions WHERE user_id=uid AND attempt_id=p_attempt_id AND scenario_id=p_scenario_id) THEN RAISE EXCEPTION 'Attempt already belongs to another scenario'; END IF;
  RETURN;
 END IF;
 INSERT INTO public.market_making_progress(user_id,scenario_id,completed,attempts,last_completed_at)
 VALUES(uid,p_scenario_id,true,1,now())
 ON CONFLICT(user_id,scenario_id) DO UPDATE SET completed=true,attempts=public.market_making_progress.attempts+1,last_completed_at=now();
END $fn$;
CREATE OR REPLACE FUNCTION public.set_market_making_completion(p_scenario_id uuid,p_completed boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE uid uuid:=auth.uid();
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
 IF p_completed IS NULL THEN RAISE EXCEPTION 'Completion status required'; END IF;
 INSERT INTO public.market_making_progress(user_id,scenario_id,completed,last_completed_at)
 VALUES(uid,p_scenario_id,p_completed,CASE WHEN p_completed THEN now() END)
 ON CONFLICT(user_id,scenario_id) DO UPDATE SET completed=p_completed,
 last_completed_at=CASE WHEN p_completed THEN now() ELSE public.market_making_progress.last_completed_at END;
END $fn$;
REVOKE ALL ON FUNCTION public.record_market_making_completion(uuid,text) FROM PUBLIC,anon;
REVOKE ALL ON FUNCTION public.set_market_making_completion(uuid,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.record_market_making_completion(uuid,text),public.set_market_making_completion(uuid,boolean) TO authenticated;
COMMIT;
