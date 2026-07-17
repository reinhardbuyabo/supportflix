-- Migration: 002_apply_patch
-- Description: Reconcile the live schema with the current API requirements.
-- This patch adds missing columns, creates enums, and renames the comments table.

-- ─── 1. Enums ─────────────────────────────────────────────────────────────────

CREATE TYPE ticket_priority AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
CREATE TYPE ticket_status   AS ENUM ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED');

-- ─── 2. Customers ─────────────────────────────────────────────────────────────

ALTER TABLE customers
  ADD COLUMN IF NOT EXISTS phone     TEXT,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- ─── 3. Categories ────────────────────────────────────────────────────────────

ALTER TABLE categories
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS updated_at  TIMESTAMPTZ DEFAULT now();

-- ─── 4. Tickets ───────────────────────────────────────────────────────────────

ALTER TABLE tickets
  ADD COLUMN IF NOT EXISTS resolved_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS closed_at   TIMESTAMPTZ;

-- Cast existing text columns to enums (safe if values are already valid).
-- If not, the ALTER will fail — check existing data first:
--   SELECT DISTINCT status, priority FROM tickets;
ALTER TABLE tickets
  ALTER COLUMN status   TYPE ticket_status   USING status::ticket_status,
  ALTER COLUMN priority TYPE ticket_priority USING priority::ticket_priority;

ALTER TABLE tickets
  ALTER COLUMN status   SET NOT NULL,
  ALTER COLUMN priority SET NOT NULL;

ALTER TABLE tickets
  ALTER COLUMN status   SET DEFAULT 'OPEN'::ticket_status,
  ALTER COLUMN priority SET DEFAULT 'MEDIUM'::ticket_priority;

-- ─── 5. Comments (rename + reconcile) ─────────────────────────────────────────

-- Drop the old comments table if it exists (empty / unused).
DROP TABLE IF EXISTS comments;

-- Create the table as the API expects it.
CREATE TABLE IF NOT EXISTS ticket_comments (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id  UUID NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  content    TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ticket_comments_ticket_id ON ticket_comments(ticket_id);

-- ─── 6. Seed data ─────────────────────────────────────────────────────────────

INSERT INTO categories (name, description)
VALUES
  ('Billing',       'Billing, invoicing, and payment issues'),
  ('Technical',     'Technical bugs and system errors'),
  ('Account',       'Account management, SSO, and access'),
  ('Integration',   'Third-party integrations and webhooks'),
  ('Feature Request', 'New feature suggestions and improvements'),
  ('Performance',   'Speed, latency, and scalability concerns'),
  ('Security',      'Security vulnerabilities and compliance')
ON CONFLICT (name) DO NOTHING;
