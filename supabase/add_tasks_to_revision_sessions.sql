-- Add tasks column to revision_sessions (array of {id, text, done} objects)
ALTER TABLE revision_sessions ADD COLUMN IF NOT EXISTS tasks JSONB DEFAULT '[]'::jsonb;
