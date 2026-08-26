ALTER TABLE public.aura_memories
  ADD COLUMN IF NOT EXISTS photo_captions jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS surprise_message text,
  ADD COLUMN IF NOT EXISTS final_message text,
  ADD COLUMN IF NOT EXISTS music_title text,
  ADD COLUMN IF NOT EXISTS music_artist text;