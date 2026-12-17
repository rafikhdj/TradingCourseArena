CREATE TABLE revision_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  day_type TEXT CHECK (day_type IN ('bureau', 'teletravail', 'weekend')),
  completed_blocks JSONB DEFAULT '[]',
  zetamach_score INTEGER,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, date)
);

ALTER TABLE revision_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own sessions" ON revision_sessions
  FOR ALL USING (auth.uid() = user_id);
