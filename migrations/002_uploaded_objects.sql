CREATE TABLE IF NOT EXISTS uploaded_objects (
  id text PRIMARY KEY,
  object_path text NOT NULL UNIQUE,
  content_type text NOT NULL,
  byte_size integer NOT NULL,
  data bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
