BEGIN;
CREATE TABLE IF NOT EXISTS preview_admin (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  login text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  failed_attempts integer NOT NULL DEFAULT 0,
  locked_until timestamptz,
  must_rotate boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS preview_session (
  token_hash text PRIMARY KEY,
  expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS preview_workspace (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  revision integer NOT NULL CHECK (revision > 0),
  ciphertext bytea NOT NULL
);
CREATE TABLE IF NOT EXISTS preview_visit (
  id uuid PRIMARY KEY,
  token_hash text NOT NULL REFERENCES preview_session(token_hash) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
COMMIT;
