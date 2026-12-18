/**
 * Generates responsive WebP variants (mobile / tablet / desktop / large) for every
 * raster image in public/images, shrinks oversized JPG/WebP originals in place and
 * writes a manifest consumed by src/lib/imageLoader.ts.
 *
 * Usage: node scripts/optimize-images.mjs
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

sharp.cache(false);
sharp.concurrency(2);

const ROOT = path.resolve(import.meta.dirname, '..');
const PUBLIC = path.join(ROOT, 'public');
const IMAGES = path.join(PUBLIC, 'images');
const OUT_REL = '/images/_r';
const OUT_DIR = path.join(PUBLIC, OUT_REL);
const MANIFEST = path.join(ROOT, 'src', 'lib', 'imageManifest.json');

const WIDTHS = [400, 800, 1280, 1920];
const QUALITY = 74;
const MAX_ORIGINAL_WIDTH = 2000;
const SHRINK_THRESHOLD = 400 * 1024;
const EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

async function* walk(dir) {
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (full === OUT_DIR) continue;
        if (entry.isDirectory()) yield* walk(full);
        else yield full;
    }
}

const sanitize = (p) => p.replace(/[^\w./-]+/g, '_');

async function readWithRetry(file, tries = 5) {
    for (let i = 0; ; i++) {
        try {
            return await fs.readFile(file);
        } catch (e) {
            if (i >= tries) throw e;
            await new Promise((r) => setTimeout(r, 300 * (i + 1)));
        }
    }
}

async function main() {
    await fs.mkdir(OUT_DIR, { recursive: true });
    const manifest = {};
    let count = 0;

    for await (const file of walk(IMAGES)) {
        const ext = path.extname(file).toLowerCase();
        if (!EXTS.has(ext)) continue;
        try {
            let input = await readWithRetry(file);
            const meta = await sharp(input).metadata();
            if (!meta.width) continue;

            if (ext !== '.png' && input.length >= SHRINK_THRESHOLD) {
                let p = sharp(input).rotate();
                if (meta.width > MAX_ORIGINAL_WIDTH) p = p.resize({ width: MAX_ORIGINAL_WIDTH });
                p = ext === '.webp' ? p.webp({ quality: 80 }) : p.jpeg({ quality: 80, mozjpeg: true });
                const buf = await p.toBuffer();
                if (buf.length < input.length * 0.9) {
                    await fs.writeFile(file, buf);
                    console.log(`shrunk ${path.relative(PUBLIC, file)}: ${(input.length / 1024) | 0}KB -> ${(buf.length / 1024) | 0}KB`);
                    input = buf;
                }
            }

            const rel = '/' + path.relative(PUBLIC, file).split(path.sep).join('/');
            const base = `${OUT_REL}/${sanitize(rel.slice('/images/'.length).replace(/\.[^.]+$/, ''))}`;
            const widths = [...new Set(WIDTHS.map((w) => Math.min(w, meta.width)))].sort((a, b) => a - b);
            const srcMtime = (await fs.stat(file)).mtimeMs;

            for (const w of widths) {
                const out = path.join(PUBLIC, `${base}-${w}.webp`);
                await fs.mkdir(path.dirname(out), { recursive: true });
                const fresh = await fs.stat(out).then((s) => s.mtimeMs >= srcMtime, () => false);
                if (fresh) continue;
                const buf = await sharp(input).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: QUALITY, effort: 5 }).toBuffer();
                await fs.writeFile(out, buf);
            }
            manifest[rel] = { base, widths };
            count++;
        } catch (e) {
            console.warn(`skip ${file}: ${e.message}`);
        }
    }

    await fs.writeFile(MANIFEST, JSON.stringify(manifest, null, 1));
    console.log(`Done: ${count} images processed, manifest written.`);
}

main();
