-- Add operand columns so we can build per-pair heatmaps and weak-spot drills
ALTER TABLE mental_math_attempts
  ADD COLUMN IF NOT EXISTS operand_a INTEGER,
  ADD COLUMN IF NOT EXISTS operand_b INTEGER;
