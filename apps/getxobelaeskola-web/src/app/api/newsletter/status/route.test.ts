import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET } from './route';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}));

vi.mock('@/lib/supabase/admin', () => ({
  createAdminClient: vi.fn(),
}));

describe('GET /api/newsletter/status', () => {
  let mockAuthGetUser: ReturnType<typeof vi.fn>;
  let mockAdminFrom: ReturnType<typeof vi.fn>;
  let mockEq: ReturnType<typeof vi.fn>;
  let mockMaybeSingle: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthGetUser = vi.fn();
    mockMaybeSingle = vi.fn();
    mockEq = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        maybeSingle: mockMaybeSingle,
      }),
    });
    const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
    mockAdminFrom = vi.fn().mockReturnValue({ select: mockSelect });

    (createClient as any).mockReturnValue({
      auth: { getUser: mockAuthGetUser },
    });
    (createAdminClient as any).mockReturnValue({
      from: mockAdminFrom,
    });
  });

  it('returns 401 { subscribed: false } when unauthenticated', async () => {
    mockAuthGetUser.mockResolvedValue({ data: { user: null }, error: null });

    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(401);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    expect(body).toEqual({ subscribed: false });
    expect(mockAdminFrom).not.toHaveBeenCalled();
  });

  it('returns 200 { subscribed: true } for an authenticated subscribed user', async () => {
    mockAuthGetUser.mockResolvedValue({
      data: { user: { id: 'u1', email: 'sailor@example.com' } },
      error: null,
    });
    mockMaybeSingle.mockResolvedValue({ data: { active: true }, error: null });

    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    expect(body).toEqual({ subscribed: true });
    expect(mockAdminFrom).toHaveBeenCalledWith('newsletter_subscriptions');
    expect(mockEq).toHaveBeenCalledWith('email', 'sailor@example.com');
  });

  it('returns 200 { subscribed: false } for an authenticated unsubscribed user', async () => {
    mockAuthGetUser.mockResolvedValue({
      data: { user: { id: 'u2', email: 'new@example.com' } },
      error: null,
    });
    mockMaybeSingle.mockResolvedValue({ data: null, error: null });

    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    expect(body).toEqual({ subscribed: false });
  });

  it('ignores any ?email= query parameter and strictly uses authenticated user.email', async () => {
    mockAuthGetUser.mockResolvedValue({
      data: { user: { id: 'u3', email: 'auth@example.com' } },
      error: null,
    });
    mockMaybeSingle.mockResolvedValue({ data: null, error: null });

    const res = await (GET as (req?: Request) => Promise<Response>)(
      new Request('http://localhost/api/newsletter/status?email=victim@example.com')
    );
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toEqual({ subscribed: false });
    expect(mockEq).toHaveBeenCalledWith('email', 'auth@example.com');
    expect(mockEq).not.toHaveBeenCalledWith('email', 'victim@example.com');
  });
});
