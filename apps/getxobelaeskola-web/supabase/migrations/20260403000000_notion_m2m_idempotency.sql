-- Phase 17: Durable Replay Protection & Idempotency for Notion M2M Sync
-- Target: DEVELOP / Staging candidate only. DO NOT execute against production without authorization.

CREATE TABLE IF NOT EXISTS public.notion_m2m_events (
    event_id UUID PRIMARY KEY,
    source_table TEXT NOT NULL,
    operation TEXT NOT NULL CHECK (operation IN ('INSERT', 'UPDATE', 'DELETE')),
    record_id TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('processing', 'completed', 'failed')),
    error_code TEXT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ NULL,
    expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_notion_m2m_events_expires_at
    ON public.notion_m2m_events (expires_at);

CREATE INDEX IF NOT EXISTS idx_notion_m2m_events_status_created_at
    ON public.notion_m2m_events (status, created_at);

-- Restrict access to service_role only (fail-closed RLS)
ALTER TABLE public.notion_m2m_events ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.notion_m2m_events FROM PUBLIC;
REVOKE ALL ON TABLE public.notion_m2m_events FROM anon;
REVOKE ALL ON TABLE public.notion_m2m_events FROM authenticated;
GRANT ALL ON TABLE public.notion_m2m_events TO service_role;
