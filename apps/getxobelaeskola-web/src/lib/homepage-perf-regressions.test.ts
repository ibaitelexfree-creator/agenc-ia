import { describe, it, expect, vi, beforeEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import { createTranslator } from 'next-intl';
import { POST as logoutPOST } from '../app/api/auth/logout/route';

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(() => ({
    auth: {
      signOut: vi.fn().mockResolvedValue({ error: null }),
    },
  })),
}));

const APP_DIR = path.resolve(__dirname, '../..');

describe('Homepage performance & media integrity regressions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('ensures all imageManifest _r WebPs for footer/collaborators and video posters exist in public/', () => {
    const manifest = JSON.parse(
      fs.readFileSync(path.join(APP_DIR, 'src/lib/imageManifest.json'), 'utf8')
    ) as Record<string, { base: string; widths: number[] }>;
    const collaborators = JSON.parse(
      fs.readFileSync(path.join(APP_DIR, 'src/data/collaborators.json'), 'utf8')
    ) as Array<{ id: string; webpFile: string }>;

    const missing: string[] = [];
    const requiredSources = [
      '/images/logo-plan-recuperacion.webp',
      '/images/collaborators/logo-kit-digital.png',
      ...collaborators.map((c) => c.webpFile),
    ];

    for (const src of requiredSources) {
      const entry = manifest[src];
      expect(entry, `Missing imageManifest entry for ${src}`).toBeDefined();
      const targetWebp = `${entry.base}-${entry.widths[0]}.webp`.replace(/^\//, '');
      const fullPath = path.join(APP_DIR, 'public', targetWebp);
      if (!fs.existsSync(fullPath)) {
        missing.push(targetWebp);
      }
    }

    for (const poster of ['videos/sea-video-s2-poster.webp', 'videos/sea-video-s3-poster.webp']) {
      if (!fs.existsSync(path.join(APP_DIR, 'public', poster))) {
        missing.push(poster);
      }
    }

    expect(missing).toEqual([]);
  });

  it('ensures homepage MP4s in public/ are optimized (<= 4.2 MB each) with moov before mdat (faststart)', () => {
    const mp4s = [
      { rel: 'public/videos/sea-video-s2.mp4', maxBytes: 4.2 * 1024 * 1024 },
      { rel: 'public/videos/sea-video-s3.mp4', maxBytes: 4.2 * 1024 * 1024 },
      { rel: 'public/images/home/parallax/Fluffy_clouds_drifting_across_sky_202606160528.mp4', maxBytes: 450 * 1024 },
    ];

    for (const { rel, maxBytes } of mp4s) {
      const fullPath = path.join(APP_DIR, rel);
      const buf = fs.readFileSync(fullPath);
      expect(buf.length, `${rel} exceeds target byte budget`).toBeLessThanOrEqual(maxBytes);

      let off = 0;
      let moovOff = -1;
      let mdatOff = -1;
      while (off + 8 <= buf.length) {
        let sz = buf.readUInt32BE(off);
        const type = buf.slice(off + 4, off + 8).toString('ascii');
        if (sz === 1 && off + 16 <= buf.length) sz = Number(buf.readBigUInt64BE(off + 8));
        else if (sz === 0) sz = buf.length - off;
        if (type === 'moov' && moovOff === -1) moovOff = off;
        if (type === 'mdat' && mdatOff === -1) mdatOff = off;
        if (sz < 8) break;
        off += sz;
      }
      expect(moovOff, `${rel} missing moov atom`).toBeGreaterThanOrEqual(0);
      expect(mdatOff, `${rel} missing mdat atom`).toBeGreaterThanOrEqual(0);
      expect(moovOff, `${rel} moov must precede mdat for faststart`).toBeLessThan(mdatOff);
    }
  });

  it('ensures Section2Curved and Section3Curved modal translation keys resolve safely across es/eu/en/fr without MISSING_MESSAGE', () => {
    const s2Src = fs.readFileSync(
      path.join(APP_DIR, 'src/components/home-prototypes/Section2Curved.tsx'),
      'utf8'
    );
    const s3Src = fs.readFileSync(
      path.join(APP_DIR, 'src/components/home-prototypes/Section3Curved.tsx'),
      'utf8'
    );

    expect(s2Src).toContain("_t.has('modal_title')");
    expect(s2Src).toContain("_t.has('modal_desc1')");
    expect(s2Src).toContain("_t.has('modal_desc2')");
    expect(s2Src).toContain("_t.has('modal_desc3')");
    expect(s3Src).toContain("_t.has('modal.custom_title')");
    expect(s3Src).toContain("_t.has('modal.custom_desc1')");
    expect(s3Src).toContain("_t.has('modal.custom_desc2')");
    expect(s3Src).toContain("_t.has('modal.custom_desc3')");

    const errors: string[] = [];
    for (const locale of ['es', 'eu', 'en', 'fr']) {
      const dict = JSON.parse(fs.readFileSync(path.join(APP_DIR, `messages/${locale}.json`), 'utf8'));
      const onError = (err: { code?: string; message: string }) => {
        errors.push(`[${locale}] ${err.code}: ${err.message}`);
      };

      const tS2 = createTranslator({ locale, messages: dict, namespace: 's2_identity', onError });
      const tS3 = createTranslator({ locale, messages: dict, namespace: 's3_adapts_new', onError });

      const s2Resolved = [
        tS2.has('modal_title') ? tS2('modal_title') : tS2('eyebrow'),
        tS2.has('modal_desc1') ? tS2('modal_desc1') : tS2('modal_p1'),
        tS2.has('modal_desc2') ? tS2('modal_desc2') : tS2('modal_p2'),
        tS2.has('modal_desc3') ? tS2('modal_desc3') : tS2('modal_p3'),
      ];
      if (!tS2.has('modal_desc1') && tS2.has('modal_p4')) {
        s2Resolved.push(tS2('modal_p4'));
      }
      for (const val of s2Resolved) {
        expect(val.trim().length, `[${locale}] empty Section2 modal copy`).toBeGreaterThan(0);
      }

      const s3Resolved = [
        tS3.has('modal.custom_title') ? tS3('modal.custom_title') : tS3('modal.title'),
        tS3.has('modal.custom_desc1') ? tS3('modal.custom_desc1') : tS3('modal.intro1'),
        tS3.has('modal.custom_desc2') ? tS3('modal.custom_desc2') : tS3('modal.intro2'),
        tS3.has('modal.custom_desc3') ? tS3('modal.custom_desc3') : tS3('modal.modern_3'),
      ];
      for (const val of s3Resolved) {
        expect(val.trim().length, `[${locale}] empty Section3 modal copy`).toBeGreaterThan(0);
      }
    }

    expect(errors).toEqual([]);
  });

  it('clears gbe_has_session with Secure flag when logout is called behind an HTTPS reverse proxy', async () => {
    const req = new Request('http://0.0.0.0:3000/api/auth/logout?locale=es', {
      method: 'POST',
      headers: {
        'x-forwarded-proto': 'https',
        host: 'develop.controlmanager.cloud',
      },
    });
    const res = await logoutPOST(req);
    const setCookie = res.headers.get('set-cookie') || '';
    expect(setCookie).toContain('gbe_has_session=');
    expect(setCookie.toLowerCase()).toContain('max-age=0');
    expect(setCookie.toLowerCase()).toContain('secure');
  });
});
