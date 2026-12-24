import crypto from 'crypto';

export const NOTION_M2M_ALLOWED_TABLES = [
    'actividades',
    'cursos',
    'embarcaciones',
    'habilidades',
    'instructores',
    'profiles',
    'reservas_alquiler',
] as const;

export type NotionM2MTable = (typeof NOTION_M2M_ALLOWED_TABLES)[number];

export const NOTION_M2M_ALLOWED_OPERATIONS = ['INSERT', 'UPDATE', 'DELETE'] as const;
export type NotionM2MOperation = (typeof NOTION_M2M_ALLOWED_OPERATIONS)[number];

export const NOTION_M2M_ALLOWED_EVENT_TYPES = ['db.record.changed'] as const;
export type NotionM2MEventType = (typeof NOTION_M2M_ALLOWED_EVENT_TYPES)[number];

export const NOTION_M2M_MAX_BODY_BYTES = 8192;
export const NOTION_M2M_MIN_SECRET_LENGTH = 32;
export const NOTION_M2M_DEFAULT_SKEW_SECONDS = 300;
export const NOTION_M2M_MIN_SKEW_SECONDS = 30;
export const NOTION_M2M_MAX_SKEW_SECONDS = 900;

/**
 * Strict per-table allowlist of non-PII fields permitted in M2M event payloads.
 * Sensitive fields (dni, email, telefono, direccion, stripe_*, tokens, OLD/NEW) are excluded.
 */
export const NOTION_M2M_ALLOWED_FIELDS: Record<NotionM2MTable, readonly string[]> = {
    actividades: ['nombre', 'tipo', 'estado', 'fecha_inicio', 'fecha_fin'],
    cursos: ['nombre', 'nivel', 'activo', 'precio', 'duracion_horas'],
    embarcaciones: ['nombre', 'tipo', 'estado', 'capacidad'],
    habilidades: ['nombre', 'categoria', 'nivel'],
    instructores: ['nombre_publico', 'especialidad', 'activo'],
    profiles: ['rol', 'estado_membresia', 'activo'],
    reservas_alquiler: ['embarcacion_id', 'fecha_inicio', 'fecha_fin', 'estado'],
};

export interface NotionM2MEventPayload {
    eventType: NotionM2MEventType;
    table: NotionM2MTable;
    operation: NotionM2MOperation;
    recordId: string;
    fields?: Record<string, string | number | boolean | null>;
}

export interface NotionM2MConfig {
    enabled: boolean;
    secret: string;
    maxSkewSeconds: number;
}

const UUID_V4_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const TIMESTAMP_REGEX = /^\d{10}$/;
const SIGNATURE_REGEX = /^v1=([0-9a-f]{64})$/;
const RECORD_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;
const ALLOWED_TOP_LEVEL_KEYS = new Set(['eventType', 'table', 'operation', 'recordId', 'fields']);

export function getNotionM2MConfig():
    | { ok: true; config: NotionM2MConfig }
    | { ok: false; status: number; error: string } {
    if (process.env.NOTION_M2M_ENABLED !== 'true') {
        return { ok: false, status: 503, error: 'Notion M2M integration is disabled' };
    }

    const secret = process.env.NOTION_M2M_SECRET;
    if (!secret || typeof secret !== 'string' || secret.trim().length < NOTION_M2M_MIN_SECRET_LENGTH) {
        return { ok: false, status: 503, error: 'Notion M2M secret is missing or malformed' };
    }

    let maxSkewSeconds = NOTION_M2M_DEFAULT_SKEW_SECONDS;
    const rawSkew = process.env.NOTION_M2M_MAX_SKEW_SECONDS;
    if (rawSkew !== undefined && rawSkew !== '') {
        const parsed = Number(rawSkew);
        if (
            !Number.isInteger(parsed) ||
            parsed < NOTION_M2M_MIN_SKEW_SECONDS ||
            parsed > NOTION_M2M_MAX_SKEW_SECONDS
        ) {
            return { ok: false, status: 503, error: 'Invalid Notion M2M clock skew configuration' };
        }
        maxSkewSeconds = parsed;
    }

    return {
        ok: true,
        config: {
            enabled: true,
            secret,
            maxSkewSeconds,
        },
    };
}

export function buildCanonicalSigningString(params: {
    method: string;
    pathname: string;
    timestamp: string;
    eventId: string;
    rawBody: string;
}): string {
    return [
        params.method.toUpperCase(),
        params.pathname,
        params.timestamp,
        params.eventId,
        params.rawBody,
    ].join('\n');
}

export function signNotionM2MRequest(
    params: {
        method: string;
        pathname: string;
        timestamp: string;
        eventId: string;
        rawBody: string;
    },
    secret: string
): string {
    const canonical = buildCanonicalSigningString(params);
    const digest = crypto.createHmac('sha256', secret).update(canonical, 'utf8').digest('hex');
    return `v1=${digest}`;
}

export function verifyNotionM2MHeaders(params: {
    method: string;
    pathname: string;
    rawBody: string;
    signatureHeader: string | null;
    timestampHeader: string | null;
    eventIdHeader: string | null;
    secret: string;
    maxSkewSeconds: number;
    nowSeconds?: number;
}): { ok: true; eventId: string; timestamp: number } | { ok: false; status: number; error: string } {
    const {
        method,
        pathname,
        rawBody,
        signatureHeader,
        timestampHeader,
        eventIdHeader,
        secret,
        maxSkewSeconds,
    } = params;

    if (!signatureHeader || !timestampHeader || !eventIdHeader) {
        return { ok: false, status: 401, error: 'Missing required M2M authentication headers' };
    }

    if (!UUID_V4_REGEX.test(eventIdHeader)) {
        return { ok: false, status: 400, error: 'Invalid X-Event-Id format (UUIDv4 required)' };
    }

    if (!TIMESTAMP_REGEX.test(timestampHeader)) {
        return { ok: false, status: 401, error: 'Invalid X-Notion-Timestamp format' };
    }

    const timestamp = Number(timestampHeader);
    const nowSeconds = params.nowSeconds ?? Math.floor(Date.now() / 1000);
    const skew = Math.abs(nowSeconds - timestamp);
    if (skew > maxSkewSeconds) {
        return { ok: false, status: 401, error: 'Request timestamp outside permitted clock skew' };
    }

    const sigMatch = SIGNATURE_REGEX.exec(signatureHeader);
    if (!sigMatch) {
        return { ok: false, status: 401, error: 'Malformed X-Notion-Signature' };
    }

    const providedHex = sigMatch[1];
    const expectedSig = signNotionM2MRequest(
        { method, pathname, timestamp: timestampHeader, eventId: eventIdHeader, rawBody },
        secret
    );
    const expectedHex = expectedSig.slice(3);

    const providedBuf = Buffer.from(providedHex, 'hex');
    const expectedBuf = Buffer.from(expectedHex, 'hex');

    if (providedBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(providedBuf, expectedBuf)) {
        return { ok: false, status: 401, error: 'Invalid M2M signature' };
    }

    return { ok: true, eventId: eventIdHeader, timestamp };
}

export function validateNotionM2MPayload(
    rawBody: string
): { ok: true; payload: NotionM2MEventPayload } | { ok: false; status: number; error: string } {
    if (Buffer.byteLength(rawBody, 'utf8') > NOTION_M2M_MAX_BODY_BYTES) {
        return { ok: false, status: 413, error: 'Payload exceeds maximum allowed size' };
    }

    let parsed: unknown;
    try {
        parsed = JSON.parse(rawBody);
    } catch {
        return { ok: false, status: 400, error: 'Invalid JSON payload' };
    }

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { ok: false, status: 400, error: 'Payload must be a JSON object' };
    }

    const obj = parsed as Record<string, unknown>;
    for (const key of Object.keys(obj)) {
        if (!ALLOWED_TOP_LEVEL_KEYS.has(key)) {
            return { ok: false, status: 400, error: `Unexpected field: ${key}` };
        }
    }

    if (
        typeof obj.eventType !== 'string' ||
        !NOTION_M2M_ALLOWED_EVENT_TYPES.includes(obj.eventType as NotionM2MEventType)
    ) {
        return { ok: false, status: 400, error: 'Unsupported eventType' };
    }

    if (
        typeof obj.table !== 'string' ||
        !NOTION_M2M_ALLOWED_TABLES.includes(obj.table as NotionM2MTable)
    ) {
        return { ok: false, status: 400, error: 'Unsupported source table' };
    }

    if (
        typeof obj.operation !== 'string' ||
        !NOTION_M2M_ALLOWED_OPERATIONS.includes(obj.operation as NotionM2MOperation)
    ) {
        return { ok: false, status: 400, error: 'Unsupported operation' };
    }

    if (typeof obj.recordId !== 'string' || !RECORD_ID_REGEX.test(obj.recordId)) {
        return { ok: false, status: 400, error: 'Invalid recordId' };
    }

    const table = obj.table as NotionM2MTable;
    let validatedFields: Record<string, string | number | boolean | null> | undefined;

    if (obj.fields !== undefined) {
        if (!obj.fields || typeof obj.fields !== 'object' || Array.isArray(obj.fields)) {
            return { ok: false, status: 400, error: 'fields must be an object' };
        }

        const allowedFields = new Set(NOTION_M2M_ALLOWED_FIELDS[table]);
        validatedFields = {};

        for (const [k, v] of Object.entries(obj.fields as Record<string, unknown>)) {
            if (!allowedFields.has(k)) {
                return { ok: false, status: 400, error: `Disallowed field for ${table}: ${k}` };
            }
            if (v !== null && typeof v !== 'string' && typeof v !== 'number' && typeof v !== 'boolean') {
                return { ok: false, status: 400, error: `Invalid value type for field: ${k}` };
            }
            if (typeof v === 'string' && v.length > 512) {
                return { ok: false, status: 400, error: `Field exceeds max length: ${k}` };
            }
            validatedFields[k] = v;
        }
    }

    return {
        ok: true,
        payload: {
            eventType: obj.eventType as NotionM2MEventType,
            table,
            operation: obj.operation as NotionM2MOperation,
            recordId: obj.recordId,
            ...(validatedFields ? { fields: validatedFields } : {}),
        },
    };
}
