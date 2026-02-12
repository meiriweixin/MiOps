-- =============================================================
-- Migration 001: Feature Approval Workflow
-- Tables:  MiopsWX_custom_features, MiopsWX_feature_approvals
-- =============================================================

-- Submitted features (pending → approved)
CREATE TABLE public."MiopsWX_custom_features" (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  model_name    TEXT        NOT NULL,
  name          TEXT        NOT NULL,
  definition    TEXT        NOT NULL,
  type          TEXT        NOT NULL CHECK (type IN ('Numerical','Categorical','Date')),
  value_if_null TEXT        NOT NULL,
  last_updated  TEXT        NOT NULL,
  tags          TEXT[]      NOT NULL DEFAULT '{}',
  submitted_by  TEXT        NOT NULL,
  status        TEXT        NOT NULL DEFAULT 'pending'
                            CHECK (status IN ('pending','approved')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  approved_at   TIMESTAMPTZ
);

-- One row per (feature, approver) — unique constraint = idempotent voting
CREATE TABLE public."MiopsWX_feature_approvals" (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  feature_id  UUID        NOT NULL REFERENCES public."MiopsWX_custom_features"(id) ON DELETE CASCADE,
  approved_by TEXT        NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (feature_id, approved_by)
);

-- =============================================================
-- Row Level Security
-- =============================================================
ALTER TABLE public."MiopsWX_custom_features"   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."MiopsWX_feature_approvals" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "MiopsWX_read_custom_features"
  ON public."MiopsWX_custom_features"
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "MiopsWX_insert_custom_features"
  ON public."MiopsWX_custom_features"
  FOR INSERT TO authenticated
  WITH CHECK (true);

CREATE POLICY "MiopsWX_update_custom_features"
  ON public."MiopsWX_custom_features"
  FOR UPDATE TO authenticated
  USING (true);

CREATE POLICY "MiopsWX_read_feature_approvals"
  ON public."MiopsWX_feature_approvals"
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "MiopsWX_insert_feature_approvals"
  ON public."MiopsWX_feature_approvals"
  FOR INSERT TO authenticated
  WITH CHECK (approved_by = (auth.jwt() ->> 'email'));
