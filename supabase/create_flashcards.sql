-- =============================================
-- FLASHCARD SYSTEM
-- Decks > Tags > Cards, with user progress
-- =============================================

-- Decks: top-level grouping (e.g., "Delta & Gamma", "Stats & Payoff")
CREATE TABLE IF NOT EXISTS flashcard_decks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  topic TEXT NOT NULL DEFAULT 'derivatives',
  icon_emoji TEXT DEFAULT '📚',
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Tags within a deck (e.g., "Delta", "Gamma", "Formules")
CREATE TABLE IF NOT EXISTS flashcard_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deck_id UUID NOT NULL REFERENCES flashcard_decks(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  order_index INTEGER DEFAULT 0
);

-- Individual flashcards
CREATE TABLE IF NOT EXISTS flashcards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deck_id UUID NOT NULL REFERENCES flashcard_decks(id) ON DELETE CASCADE,
  tag_id UUID REFERENCES flashcard_tags(id) ON DELETE SET NULL,
  question TEXT NOT NULL,
  hint TEXT,
  answer TEXT NOT NULL,
  formulas JSONB DEFAULT '[]'::jsonb,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- User progress per card
CREATE TABLE IF NOT EXISTS flashcard_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  flashcard_id UUID NOT NULL REFERENCES flashcards(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('known', 'to_review')),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, flashcard_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_flashcards_deck_id ON flashcards(deck_id);
CREATE INDEX IF NOT EXISTS idx_flashcard_tags_deck_id ON flashcard_tags(deck_id);
CREATE INDEX IF NOT EXISTS idx_flashcard_progress_user ON flashcard_progress(user_id);

-- RLS
ALTER TABLE flashcard_decks ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcard_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcards ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcard_progress ENABLE ROW LEVEL SECURITY;

-- Everyone can read decks, tags, and cards
CREATE POLICY "Anyone can read decks" ON flashcard_decks FOR SELECT USING (true);
CREATE POLICY "Anyone can read tags" ON flashcard_tags FOR SELECT USING (true);
CREATE POLICY "Anyone can read cards" ON flashcards FOR SELECT USING (true);

-- Progress: users can only read/write their own
CREATE POLICY "Users can read own progress" ON flashcard_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own progress" ON flashcard_progress FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own progress" ON flashcard_progress FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own progress" ON flashcard_progress FOR DELETE USING (auth.uid() = user_id);

-- =============================================
-- SAMPLE DATA: One deck with a few sample cards
-- (You'll replace this with real content later)
-- =============================================

INSERT INTO flashcard_decks (id, title, description, topic, icon_emoji, order_index)
VALUES ('11111111-1111-1111-1111-111111111111', 'Delta & Gamma', 'Les Greeks fondamentaux : Delta et Gamma', 'derivatives', '📈', 1);

INSERT INTO flashcard_tags (id, deck_id, name, order_index) VALUES
  ('aaaa0001-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Delta', 1),
  ('aaaa0002-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'Gamma', 2),
  ('aaaa0003-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 'Formules', 3);

INSERT INTO flashcards (deck_id, tag_id, question, hint, answer, formulas, order_index) VALUES
  ('11111111-1111-1111-1111-111111111111', 'aaaa0001-0000-0000-0000-000000000001',
   'Quelle est la définition du Delta ?',
   'Pense à la dérivée première...',
   'Le Delta est la première dérivée de la valeur d''une option par rapport au prix du sous-jacent. Il mesure la sensibilité du prix de l''option à un mouvement de 1€ du sous-jacent.',
   '["Δ_call = ∂C/∂S = N(d₁)", "Δ_put = ∂P/∂S = N(d₁) - 1"]'::jsonb,
   1),
  ('11111111-1111-1111-1111-111111111111', 'aaaa0001-0000-0000-0000-000000000001',
   'Quelle est la plage de valeurs du Delta pour un Call ?',
   'Pense aux bornes...',
   'Le Delta d''un Call est compris entre 0 et 1. Un call deep ITM a un delta proche de 1, un call deep OTM a un delta proche de 0, et un call ATM a un delta autour de 0.5.',
   '["0 ≤ Δ_call ≤ 1"]'::jsonb,
   2),
  ('11111111-1111-1111-1111-111111111111', 'aaaa0002-0000-0000-0000-000000000002',
   'Quelle est la définition du Gamma ?',
   'Pense à la dérivée seconde...',
   'Le Gamma est la dérivée seconde de la valeur de l''option par rapport au prix du sous-jacent. C''est aussi la dérivée première du Delta. Il mesure la convexité de l''option.',
   '["Γ = ∂²C/∂S² = ∂Δ/∂S"]'::jsonb,
   3);
