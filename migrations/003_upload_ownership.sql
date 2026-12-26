ALTER TABLE uploaded_objects ADD COLUMN IF NOT EXISTS owner_sub text;

CREATE TABLE IF NOT EXISTS upload_slots (
  id text PRIMARY KEY,
  owner_sub text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
