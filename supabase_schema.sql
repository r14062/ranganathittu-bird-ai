-- Optional: the same schema for Supabase/PostgreSQL if you later host the database online.
-- The local app uses SQLite (backend/data/sanctuary.db) and needs none of this.
create table if not exists birds (
  bird_id text primary key,
  english_name text not null,
  kannada_name text,
  hindi_name text,
  scientific_name text not null unique,
  image_url text,
  audio_url text,
  characteristics jsonb,   -- {"en": "...", "kn": "...", "hi": "..."}
  habitat jsonb,
  food jsonb,
  migration jsonb,
  conservation_status text,
  category text,
  distribution jsonb,
  facts jsonb,
  vocal_description jsonb,
  birdnet_detectable boolean default true,
  wiki_title text,
  image_credit jsonb,
  audio_credit jsonb
);
create table if not exists messages (
  id bigserial primary key, name text, email text, message text not null, created_at timestamptz default now()
);
