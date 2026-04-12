-- Table to track per-user, per-question status (completed / saved)
CREATE TABLE IF NOT EXISTS question_progress (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  question_id TEXT NOT NULL,
  topic       TEXT NOT NULL,
  is_completed BOOLEAN DEFAULT FALSE,
  is_saved    BOOLEAN DEFAULT FALSE,
  updated_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, question_id)
);

-- Index for fast per-user queries
CREATE INDEX IF NOT EXISTS question_progress_user_idx
  ON question_progress (user_id, topic);

-- Row Level Security
ALTER TABLE question_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own question progress"
  ON question_progress FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
