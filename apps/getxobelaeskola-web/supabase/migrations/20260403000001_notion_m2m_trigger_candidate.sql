-- Phase 17: Candidate M2M Trigger Function (NOT ACTIVE / NOT EXECUTED IN PRODUCTION)
-- Replaces legacy query-string secret & full OLD/NEW payload with minimal HMAC-signed M2M event.
-- Requires: pg_net, pgcrypto, and operator-provisioned vault/app.settings for notion_m2m_secret and target_url.

CREATE OR REPLACE FUNCTION public.trigger_notion_m2m_sync()
RETURNS TRIGGER AS $$
DECLARE
    v_table TEXT := TG_TABLE_NAME;
    v_op TEXT := TG_OP;
    v_record_id TEXT;
    v_event_id TEXT := gen_random_uuid()::TEXT;
    v_timestamp TEXT := FLOOR(EXTRACT(EPOCH FROM NOW()))::BIGINT::TEXT;
    v_pathname TEXT := '/api/internal/notion-m2m/sync';
    v_target_url TEXT := current_setting('app.settings.notion_m2m_url', true);
    v_secret TEXT := current_setting('app.settings.notion_m2m_secret', true);
    v_body TEXT;
    v_canonical TEXT;
    v_sig TEXT;
BEGIN
    IF v_target_url IS NULL OR v_secret IS NULL THEN
        -- Fail closed: do not transmit if unconfigured
        RETURN COALESCE(NEW, OLD);
    END IF;

    v_record_id := COALESCE(NEW.id::TEXT, OLD.id::TEXT);
    v_body := json_build_object(
        'eventType', 'db.record.changed',
        'table', v_table,
        'operation', v_op,
        'recordId', v_record_id
    )::TEXT;

    v_canonical := 'POST' || E'\n' || v_pathname || E'\n' || v_timestamp || E'\n' || v_event_id || E'\n' || v_body;
    v_sig := 'v1=' || encode(hmac(v_canonical::bytea, v_secret::bytea, 'sha256'), 'hex');

    PERFORM net.http_post(
        url := v_target_url,
        headers := jsonb_build_object(
            'Content-Type', 'application/json',
            'X-Notion-Signature', v_sig,
            'X-Notion-Timestamp', v_timestamp,
            'X-Event-Id', v_event_id
        ),
        body := v_body::jsonb
    );

    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
