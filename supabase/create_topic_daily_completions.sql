-- Per-topic daily completion tracking
-- One row per session completed (multiple allowed per topic per day)
CREATE TABLE IF NOT EXISTS topic_daily_completions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  topic TEXT NOT NULL,
  score_pct INTEGER,          -- 0-100, best effort
  session_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS topic_daily_completions_user_date
  ON topic_daily_completions(user_id, session_date);

ALTER TABLE topic_daily_completions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own topic completions"
  ON topic_daily_completions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can read own topic completions"
  ON topic_daily_completions FOR SELECT
  USING (auth.uid() = user_id);
