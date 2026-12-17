-- Table for individual mental math question attempts (detailed stats)
CREATE TABLE IF NOT EXISTS mental_math_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id UUID REFERENCES mental_math_sessions(id) ON DELETE SET NULL,
  question_type TEXT NOT NULL CHECK (question_type IN ('integer', 'fraction', 'decimal')),
  operator TEXT NOT NULL CHECK (operator IN ('addition', 'subtraction', 'multiplication', 'division')),
  has_gap BOOLEAN NOT NULL DEFAULT false,
  time_ms INTEGER NOT NULL,
  is_correct BOOLEAN NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Index for fast user queries
CREATE INDEX IF NOT EXISTS idx_mental_math_attempts_user_id ON mental_math_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_mental_math_attempts_created_at ON mental_math_attempts(created_at);

-- RLS
ALTER TABLE mental_math_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert their own attempts"
  ON mental_math_attempts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own attempts"
  ON mental_math_attempts FOR SELECT
  USING (auth.uid() = user_id);

-- Aggregation function for stats
CREATE OR REPLACE FUNCTION get_mental_math_stats(user_id_param UUID)
RETURNS TABLE (
  question_type TEXT,
  operator TEXT,
  has_gap BOOLEAN,
  avg_time_ms NUMERIC,
  correct_pct NUMERIC,
  total_count BIGINT
)
LANGUAGE sql
STABLE
AS $$
  SELECT
    question_type,
    operator,
    has_gap,
    ROUND(AVG(time_ms)::numeric, 0) AS avg_time_ms,
    ROUND((COUNT(*) FILTER (WHERE is_correct) * 100.0 / NULLIF(COUNT(*), 0))::numeric, 1) AS correct_pct,
    COUNT(*) AS total_count
  FROM mental_math_attempts
  WHERE user_id = user_id_param
  GROUP BY question_type, operator, has_gap
  ORDER BY question_type, operator, has_gap;
$$;
