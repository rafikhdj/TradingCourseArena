-- Daily Training Sessions tracking
CREATE TABLE IF NOT EXISTS daily_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  total_questions INTEGER NOT NULL,
  correct_answers INTEGER NOT NULL,
  total_time_ms INTEGER NOT NULL,
  avg_time_per_question_ms INTEGER,
  topic_breakdown JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- RLS
ALTER TABLE daily_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own daily sessions"
  ON daily_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can read own daily sessions"
  ON daily_sessions FOR SELECT
  USING (auth.uid() = user_id);
