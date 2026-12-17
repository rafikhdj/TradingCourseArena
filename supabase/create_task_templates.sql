-- Library of reusable task templates per user
CREATE TABLE IF NOT EXISTS task_templates (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name        TEXT NOT NULL,
  color       TEXT DEFAULT '#00D4FF',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS task_templates_user_idx ON task_templates(user_id);

ALTER TABLE task_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own task templates"
  ON task_templates FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Add tasks column to revision_sessions (if not already done)
ALTER TABLE revision_sessions ADD COLUMN IF NOT EXISTS tasks JSONB DEFAULT '[]'::jsonb;
