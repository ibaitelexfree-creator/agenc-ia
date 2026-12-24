import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const DEFAULT_SOURCE_BASE =
  'C:\\Users\\User\\Desktop\\WEB URKO\\IMAGENES ANGHARAD\\Ultima entrega\\Modificadas para la pagina de venta de material';

const SOURCE_BASE = process.env.MATERIAL_SOURCE_DIR || DEFAULT_SOURCE_BASE;
const OUTPUT_BASE =
  process.env.MATERIAL_OUTPUT_DIR ||
  path.resolve(process.cwd(), 'public', 'images', 'material-demo');

const TRIM_PADDING_PX = 8;
const MAX_WIDTH_THRESHOLD = 1000;
const TARGET_MAX_WIDTH = 900;

/**
 * Exact 25-asset manifest from SPEC.md §4.2
 */
const ASSET_MANIFEST = [
  // Section 1 (p1/) - 7 assets
  {
    target: 'p1/bridge-water.jpg',
    source: 'Pagina 1/Imagenes sin fondo/Cartel_náutico_Musto_en_Getxo.png_8d6c9c9f.jpg',
    mode: 'backdrop-jpg',
  },
  {
    target: 'p1/musto-official-badge.png',
    source: 'Pagina 1/Imagenes sin fondo/Removing_background_and_keeping_\u2026_0219bde1-Photoroom.png',
    mode: 'trim-png',
  },
  {
    target: 'p1/icon-jacket.png',
    source: 'Pagina 1/Imagenes sin fondo/Eliminar_todo_excepto_abrigo_cen\u2026_a0dc9fcd-Photoroom.png',
    mode: 'trim-png',
  },
  {
    target: 'p1/icon-boot.png',
    source: 'Pagina 1/Imagenes sin fondo/Centering_shoe_line_drawing_7e182398-Photoroom.png',
    mode: 'trim-png',
  },
  {
    target: 'p1/icon-gloves.png',
    source: 'Pagina 1/Imagenes sin fondo/Cartel_náutico_Musto_en_Getxo.png_4a64350b-Photoroom.png',
    mode: 'trim-png',
  },
  {
    target: 'p1/icon-backpack.png',
    source: 'Pagina 1/Imagenes sin fondo/Crear_dibujo_lineal_de_mochila_5d927460-Photoroom.png',
    mode: 'trim-png',
  },
  {
    target: 'p1/catalog-book.png',
    source: 'Pagina 1/Imagnbees con fondoo blanco/Dejar_libro_con_ropa_18997b19.jpg',
    mode: 'catalog-book-floodfill',
  },

  // Section 2 (p2/) - 9 assets
  {
    target: 'p2/guantes-cortos.png',
    source: 'Pagina 2/Imagenes sin fondo/cartel_accesorios_corregido_getxo_bela_eskola.png_d46b3634-Photoroom.png',
    mode: 'trim-png',
  },
  {
    target: 'p2/guantes-largos.png',
    source: 'Pagina 2/Imagenes sin fondo/cartel_accesorios_corregido_getxo_bela_eskola.png_2480fd41-Photoroom.png',
    mode: 'trim-png',
  },
  {
    target: 'p2/rodilleras.png',
    source: 'Pagina 2/Imagenes sin fondo/cartel_accesorios_corregido_getxo_bela_eskola.png_e5909cf7-Photoroom.png',
    mode: 'trim-png',
  },
  {
    target: 'p2/visera.png',
    source: 'Pagina 2/Imagenes sin fondo/cartel_accesorios_corregido_getxo_bela_eskola.png_5cd5bb5a-Photoroom.png',
    mode: 'trim-png',
  },
  {
    target: 'p2/tapaorejas.png',
    source: 'Pagina 2/Imagenes sin fondo/cartel_accesorios_corregido_getxo_bela_eskola.png_cab6c166-Photoroom.png',
    mode: 'trim-png',
  },
  {
    target: 'p2/funda-movil.png',
    source: 'Pagina 2/Imagenes sin fondo/Eliminar_resoto_y_dejar_blanco_9fb38bb5-Photoroom.png',
    mode: 'trim-png',
  },
  {
    target: 'p2/flotagafas.png',
    source: 'Pagina 2/Imagenes sin fondo/cartel_accesorios_corregido_getxo_bela_eskola.png_0ea6f1ae-Photoroom.png',
    mode: 'trim-png',
  },
  {
    target: 'p2/amarra-navajas.png',
    source: 'Pagina 2/Imagenes sin fondo/Edit_clothing_and_make_white_a6424f91-Photoroom.png',
    mode: 'trim-png',
  },
  {
    target: 'p2/navaja-multiusos.png',
    source: 'Pagina 2/Imagenes sin fondo/cartel_accesorios_corregido_getxo_bela_eskola.png_b881fae9 (1)-Photoroom.png',
    mode: 'trim-png',
  },

  // Section 3 (p3/) - 9 assets
  {
    target: 'p3/discount-banner.png',
    source: 'Pagina 3/Imagenes sin fondo/Remove_text_except_discount_banner_23b7520b-Photoroom.png',
    mode: 'trim-png',
  },
  {
    target: 'p3/chaqueta-br2.png',
    source: 'Pagina 3/Imagenes sin fondo/1-Oferta_Náutica_Getxo_Ropa_Musto_0c5c7b6a-Photoroom.png',
    mode: 'trim-png',
  },
  {
    target: 'p3/peto-br2.png',
    source: 'Pagina 3/Imagenes sin fondo/2-Editing_image_of_pants_1f11b9f3-Photoroom.png',
    mode: 'trim-png',
  },
  {
    target: 'p3/aqua-top.png',
    source: 'Pagina 3/Imagenes sin fondo/3-Edit_blue_sweatshirt_image_b2c25910-Photoroom.png',
    mode: 'trim-png',
  },
  {
    target: 'p3/camiseta-getxo.png',
    source: 'Pagina 3/Imagenes sin fondo/4-Oferta_Náutica_Getxo_Ropa_Musto_5d374423-Photoroom.png',
    mode: 'trim-png',
  },
  {
    target: 'p3/neopreno-scubapro.png',
    source: 'Pagina 3/Imagenes sin fondo/5-Edit_wetsuit_on_white_background_1392ac14-Photoroom.png',
    mode: 'trim-png',
  },
  {
    target: 'p3/gorra-verano.png',
    source: 'Pagina 3/Imagenes sin fondo/6-Isolate_specific_cap_image_7efff5d7-Photoroom.png',
    mode: 'trim-png',
  },
  {
    target: 'p3/gorra-mpx.png',
    source: 'Pagina 3/Imagenes sin fondo/7-Oferta_Náutica_Getxo_Ropa_Musto_88b8ea53-Photoroom.png',
    mode: 'trim-png',
  },
  {
    target: 'p3/visera-musto.png',
    source: 'Pagina 3/Imagenes sin fondo/8-Editing_image_to_isolate_cap_52afc904-Photoroom.png',
    mode: 'trim-png',
  },
];

async function processBackdropJpg(sourcePath, targetPath) {
  await sharp(sourcePath)
    .jpeg({ quality: 90, mozjpeg: true })
    .toFile(targetPath);
  const meta = await sharp(targetPath).metadata();
  return { width: meta.width, height: meta.height };
}

async function finalizeTrimmedPngBuffer(inputBuffer, targetPath) {
  // Trim transparent margins with gentle alpha threshold
  const trimmed = await sharp(inputBuffer)
    .ensureAlpha()
    .trim({ threshold: 10 })
    .toBuffer({ resolveWithObject: true });

  let pipeline = sharp(trimmed.data);
  if (trimmed.info.width > MAX_WIDTH_THRESHOLD) {
    pipeline = pipeline.resize({
      width: TARGET_MAX_WIDTH,
      withoutEnlargement: true,
    });
  }

  const resized = await pipeline
    .extend({
      top: TRIM_PADDING_PX,
      bottom: TRIM_PADDING_PX,
      left: TRIM_PADDING_PX,
      right: TRIM_PADDING_PX,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png({ compressionLevel: 9 })
    .toFile(targetPath);

  return { width: resized.width, height: resized.height };
}

async function processTrimPng(sourcePath, targetPath) {
  const inputBuffer = await fs.readFile(sourcePath);
  return finalizeTrimmedPngBuffer(inputBuffer, targetPath);
}

/**
 * Low-chroma shadow-aware border flood-fill for catalog-book.png:
 * 1. Flood-fills pure/near-white exterior backdrop from borders.
 * 2. Expands into soft neutral-grey exterior cast shadows (gradual luminance
 *    ramp) while stopping at sharp page/cover boundaries so white interior
 *    catalog pages stay opaque.
 * 3. Removes tiny disconnected shadow speckles (< 150px) and applies 1-2px
 *    soft edge feathering.
 */
async function processCatalogBook(sourcePath, targetPath) {
  const { data, info } = await sharp(sourcePath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height } = info;
  const total = width * height;
  const lum = new Uint8Array(total);
  const chroma = new Uint8Array(total);

  for (let i = 0; i < total; i++) {
    const o = i * 4;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    lum[i] = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
    chroma[i] = Math.max(r, g, b) - Math.min(r, g, b);
  }

  const exterior = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const trySeed = (x, y) => {
    const idx = y * width + x;
    if (!exterior[idx] && lum[idx] >= 248 && chroma[idx] <= 5) {
      exterior[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    trySeed(x, 0);
    trySeed(x, height - 1);
  }
  for (let y = 1; y < height - 1; y++) {
    trySeed(0, y);
    trySeed(width - 1, y);
  }

  const dx = [1, -1, 0, 0];
  const dy = [0, 0, 1, -1];

  // Stage 1: Pure/near-white exterior backdrop
  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;

    for (let d = 0; d < 4; d++) {
      const nx = x + dx[d];
      const ny = y + dy[d];
      if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
      const nIdx = ny * width + nx;
      if (exterior[nIdx]) continue;

      if (lum[nIdx] >= 248 && chroma[nIdx] <= 5) {
        exterior[nIdx] = 1;
        queue[tail++] = nIdx;
      }
    }
  }

  // Helper: detect if a boundary pixel sits on a crisp light-page edge
  // (fast luminance drop from >=248 to <=241 over <=6px) vs a wide soft cast shadow
  const isSharpLightPageEdge = (x, y) => {
    let minL = 255;
    let maxL = 0;
    const radius = 5;
    const x0 = Math.max(0, x - radius);
    const x1 = Math.min(width - 1, x + radius);
    const y0 = Math.max(0, y - radius);
    const y1 = Math.min(height - 1, y + radius);
    for (let yy = y0; yy <= y1; yy++) {
      for (let xx = x0; xx <= x1; xx++) {
        const l = lum[yy * width + xx];
        if (l < minL) minL = l;
        if (l > maxL) maxL = l;
      }
    }
    return maxL >= 248 && minL >= 220 && maxL - minL >= 9;
  };

  // Stage 2: Seed gradual neutral-grey cast shadow from Stage-1 boundary
  head = 0;
  tail = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (exterior[idx]) continue;
      const touchesExterior =
        exterior[idx - 1] ||
        exterior[idx + 1] ||
        exterior[idx - width] ||
        exterior[idx + width];
      if (!touchesExterior) continue;

      if (
        chroma[idx] <= 3 &&
        lum[idx] >= 180 &&
        lum[idx] < 248 &&
        !isSharpLightPageEdge(x, y)
      ) {
        exterior[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;
    const pLum = lum[idx];

    for (let d = 0; d < 4; d++) {
      const nx = x + dx[d];
      const ny = y + dy[d];
      if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
      const nIdx = ny * width + nx;
      if (exterior[nIdx]) continue;

      const qLum = lum[nIdx];
      const qCh = chroma[nIdx];
      if (
        qCh <= 3 &&
        qLum >= 60 &&
        Math.abs(qLum - pLum) <= 8 &&
        !isSharpLightPageEdge(nx, ny)
      ) {
        exterior[nIdx] = 1;
        queue[tail++] = nIdx;
      }
    }
  }

  // Stage 3: Keep only the largest connected non-exterior component (the catalog book)
  // so any disconnected exterior shadow fragments are removed cleanly
  const visited = new Uint8Array(total);
  const compQueue = new Int32Array(total);
  const components = [];
  let maxCompSize = 0;
  let maxCompIndex = -1;

  for (let i = 0; i < total; i++) {
    if (exterior[i] || visited[i]) continue;
    let cHead = 0;
    let cTail = 0;
    visited[i] = 1;
    compQueue[cTail++] = i;

    while (cHead < cTail) {
      const curr = compQueue[cHead++];
      const cx = curr % width;
      const cy = (curr - cx) / width;
      for (let d = 0; d < 4; d++) {
        const nx = cx + dx[d];
        const ny = cy + dy[d];
        if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
        const nIdx = ny * width + nx;
        if (!exterior[nIdx] && !visited[nIdx]) {
          visited[nIdx] = 1;
          compQueue[cTail++] = nIdx;
        }
      }
    }

    const pixels = compQueue.slice(0, cTail);
    const compIdx = components.length;
    components.push(pixels);
    if (cTail > maxCompSize) {
      maxCompSize = cTail;
      maxCompIndex = compIdx;
    }
  }

  for (let c = 0; c < components.length; c++) {
    if (c === maxCompIndex) continue;
    const pixels = components[c];
    for (let k = 0; k < pixels.length; k++) {
      exterior[pixels[k]] = 1;
    }
  }

  // Compute 2px interior boundary distance for soft edge feathering
  const dist = new Uint8Array(total);
  dist.fill(255);
  for (let i = 0; i < total; i++) {
    if (exterior[i]) {
      dist[i] = 0;
    }
  }

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (dist[idx] === 0) continue;
      if (
        dist[idx - 1] === 0 ||
        dist[idx + 1] === 0 ||
        dist[idx - width] === 0 ||
        dist[idx + width] === 0
      ) {
        dist[idx] = 1;
      }
    }
  }

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (dist[idx] <= 1) continue;
      if (
        dist[idx - 1] === 1 ||
        dist[idx + 1] === 1 ||
        dist[idx - width] === 1 ||
        dist[idx + width] === 1
      ) {
        dist[idx] = 2;
      }
    }
  }

  // Apply alpha + soft 1-2px feathering
  for (let i = 0; i < total; i++) {
    const o = i * 4;
    if (exterior[i]) {
      data[o + 3] = 0;
    } else if (dist[i] === 1) {
      const isNeutralFringe = chroma[i] <= 4 && lum[i] < 220;
      data[o + 3] = isNeutralFringe ? 110 : 215;
    } else if (dist[i] === 2) {
      const isNeutralFringe = chroma[i] <= 4 && lum[i] < 200;
      data[o + 3] = isNeutralFringe ? 210 : 250;
    } else {
      data[o + 3] = 255;
    }
  }

  const rawPng = await sharp(data, {
    raw: { width, height, channels: 4 },
  })
    .png()
    .toBuffer();

  return finalizeTrimmedPngBuffer(rawPng, targetPath);
}

async function main() {
  console.log(`Source base: ${SOURCE_BASE}`);
  console.log(`Output base: ${OUTPUT_BASE}`);

  await fs.mkdir(path.join(OUTPUT_BASE, 'p1'), { recursive: true });
  await fs.mkdir(path.join(OUTPUT_BASE, 'p2'), { recursive: true });
  await fs.mkdir(path.join(OUTPUT_BASE, 'p3'), { recursive: true });

  const results = [];

  for (const item of ASSET_MANIFEST) {
    const sourcePath = path.join(SOURCE_BASE, item.source);
    const targetPath = path.join(OUTPUT_BASE, item.target);

    await fs.access(sourcePath);

    let dims;
    if (item.mode === 'backdrop-jpg') {
      dims = await processBackdropJpg(sourcePath, targetPath);
    } else if (item.mode === 'catalog-book-floodfill') {
      dims = await processCatalogBook(sourcePath, targetPath);
    } else {
      dims = await processTrimPng(sourcePath, targetPath);
    }

    const stat = await fs.stat(targetPath);
    results.push({
      target: item.target,
      width: dims.width,
      height: dims.height,
      kb: Math.round(stat.size / 1024),
    });
  }

  console.table(results);
  console.log(`Successfully prepared ${results.length} assets.`);
}

main().catch((err) => {
  console.error('Asset preparation failed:', err);
  process.exit(1);
});
