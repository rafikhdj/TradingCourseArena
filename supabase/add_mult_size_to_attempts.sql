-- Add mult_size column to track multiplication size (1x1 / 1x2 / 2x2)
ALTER TABLE mental_math_attempts ADD COLUMN IF NOT EXISTS mult_size TEXT;

-- Drop existing function first (return type changed)
DROP FUNCTION IF EXISTS get_mental_math_stats(UUID);

-- Recreate with mult_size in the breakdown
CREATE OR REPLACE FUNCTION get_mental_math_stats(user_id_param UUID)
RETURNS TABLE (
  question_type      TEXT,
  operator           TEXT,
  has_gap            BOOLEAN,
  mult_size          TEXT,
  user_avg_time      NUMERIC,
  user_avg_correct_pct NUMERIC,
  attempt_count      INTEGER
)
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT
    COALESCE(question_type, 'integer')  AS question_type,
    COALESCE(operator, 'multiplication') AS operator,
    COALESCE(has_gap, false)             AS has_gap,
    mult_size,
    ROUND(AVG(time_ms) / 1000.0, 2)     AS user_avg_time,
    ROUND(
      AVG(CASE WHEN is_correct THEN 1.0 ELSE 0.0 END) * 100,
      1
    )                                    AS user_avg_correct_pct,
    COUNT(*)::INTEGER                    AS attempt_count
  FROM mental_math_attempts
  WHERE user_id = user_id_param
  GROUP BY question_type, operator, has_gap, mult_size
  ORDER BY operator, question_type, mult_size NULLS LAST;
$$;
