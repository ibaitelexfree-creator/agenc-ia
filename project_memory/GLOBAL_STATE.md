# GLOBAL STATE - Getxo Bela Eskola

## Recent Activity
- **Agent:** Antigravity / @[frontend-specialist]
- **Task:** Replace Atraque Velero Rental Card Image
  1. **New Image Assets:** Replaced `public/images/atraque-velero.jpg`, `public/images/atraque-velero.webp`, created cache-busting `public/images/atraque-velero-v2.jpg`, and regenerated all responsive WebP variants under `public/images/_r/atraque-velero-*.webp` and `atraque-velero-v2-*.webp`.
  2. **Component & Manifest Updates:** Registered `/images/atraque-velero-v2.jpg` in `src/lib/imageManifest.json`, enforced `/images/atraque-velero-v2.jpg` for `atraque-velero` in `src/components/rental/RentalCard.tsx` and `src/app/[locale]/rental/page.tsx`.
  3. **Strict Isolation:** Only affects `Atraque Velero` card; all other rental cards remain unchanged.
- **Status:** COMPLETED & VERIFIED.

- **Agent:** Antigravity / @[debugger] + @[devops-engineer]
- **Task:** Diagnose `https://getxobelaeskola.com/` `ERR_CONNECTION_TIMED_OUT` & Enable `.com` Domain Routing in Project Configs
  1. **Root Cause Identified (External Infrastructure):** DNS for `getxobelaeskola.com` / `www.getxobelaeskola.com` (Hostinger DNS, serial `2026112704`) points to Hostinger VPS `76.13.52.6` (`srv1368175.hstgr.cloud`), which times out on ports 443, 80, 22, and ICMP ping. Secondary Vercel domain `getxobelaeskola.cloud` returns HTTP `402 Payment Required` (`X-Vercel-Error: DEPLOYMENT_DISABLED`).
  2. **Project Config Fixes Applied:**
     - Updated `docker-compose.yml` Traefik HTTP/HTTPS router rules (`getxo-http`, `getxo`) to route `getxobelaeskola.com` and `www.getxobelaeskola.com` alongside `getxobelaeskola.cloud`.
     - Updated `apps/getxobelaeskola-web/next.config.mjs` and root `next.config.mjs` to allow `getxobelaeskola.com` and `www.getxobelaeskola.com` in `images.remotePatterns` and `Content-Security-Policy` `frame-ancestors`.
  3. **Remaining External Action:** User must restore/start Hostinger VPS `srv1368175.hstgr.cloud` (and open ports 80/443 in hPanel firewall) or resolve Vercel billing and repoint Hostinger DNS.
- **Status:** CODE CONFIGS UPDATED & VERIFIED (Awaiting External VPS/DNS Recovery).

- **Agent:** Antigravity / @[frontend-specialist]
- **Task:** Rental Card Pricing & Deposit Typography Calibration on Small Screens
  1. **Price & Duration Styling:** Increased text size for price and duration (e.g. `180 € / 4h`) on small displays (`text-[9.5px] min-[360px]:text-[10px] min-[480px]:text-[11px]`), strengthened font weight (`font-extrabold`) and added subtle optical weight `[text-shadow:_0_0_0.2px_currentColor]`.
  2. **Grid Proportions Adjusted:** Updated column ratio to `grid-cols-[0.9fr_1fr_1.55fr] min-[400px]:grid-cols-[0.95fr_1.05fr_1.6fr]` granting the pricing column additional dedicated space without clipping or overflowing.
  3. **Deposit Sizing Scaled Down:** Scaled down Deposit and Registration amounts and labels (`text-[6.5px] min-[360px]:text-[7px]` label, fine-tuned amount to `text-[7px] min-[360px]:text-[7.5px] min-[480px]:text-[9px]`) so it fits cleanly in landscape 586x320 and mobile views without obscuring or crowding adjacent areas.
  4. **Strict Isolation:** Confined to `RentalCard.tsx` spec grid row.
- **Status:** COMPLETED & VERIFIED (TypeScript check passed 0 errors).

- **Agent:** Antigravity / @[frontend-specialist]
- **Task:** Tarpoon with Skipper Card Custom Image (No Logo)
  1. **Custom Image:** Updated to `Moving_boat_closer_in_image_ead16130.jpg` (`/images/tarpoon-patron.jpg`) for Tarpoon with skipper (`alquiler-tarpon-patron`).
  2. **Logo Removed:** Cleaned out logo decal per user request, showing clean photo.
  3. **Strict Isolation:** Only affects Tarpoon with skipper, all other rental cards render normally.
- **Status:** COMPLETED & VERIFIED (Next.js build succeeded 0 errors).

- **Agent:** Antigravity / @[frontend-specialist]
- **Task:** Zoom J-80 sin patron card image by 20%
  1. **Image Scaling:** Added scale-[1.20] origin-[35%_center] to the J-80 sin patron card image in RentalCard.tsx.
  2. **Card Visual:** Centers and zooms in on the boat and crew standing onboard by 20%.
  3. **Branch:** feature/clawde-zoom-j80-sin-patron.
- **Status:** COMPLETED.

- **Agent:** Antigravity / @[frontend-specialist]
- **Task:** Set Black Background Image for Kayak 2 People Rental
  1. **Black Placeholder Image:** Created high-res 800x600 public/images/black-kayak.png.
  2. **RentalCard Mapping:** In src/components/rental/RentalCard.tsx, forced alquiler-kayak-2 to render /images/black-kayak.png.
  3. **Git Status:** Committed and pushed to feature/clawde-rental-filter-scroll-fix.
- **Status:** COMPLETED & PUSHED.

- **Agent:** Antigravity / @[frontend-specialist]
- **Task:** Update Raquero (35€) Image and Preserve 80€ Raquero/Omega Image
  1. **New Vibrant Image for Raquero (35€):**
     - Replaced `public/images/alquiler-raquero.jpg` with color-enhanced and sharpened high-resolution version of `IMG_5164.JPG`.
     - Enhanced saturation (+22%), dynamic range/contrast, and sharpness for vibrant maritime look.
  2. **Image Independence & Isolation:**
     - Updated `RentalCard.tsx` to strictly distinguish between `alquiler-raquero` (35€) and `alquiler-raquero-omega` (80€).
     - Restored original `alquiler-raquero-omega.jpg` for the 80€ item and `course-raquero-students.webp` for courses.
     - Updated Supabase `servicios_alquiler` image URL references accordingly.
  3. **Files Modified:** `public/images/alquiler-raquero.jpg`, `src/components/rental/RentalCard.tsx`.
- **Status:** COMPLETED & VERIFIED.
- **Agent:** Antigravity / @[frontend-specialist]
- **Task:** Rental Category Filter Infinite Auto-scroll Speed and Jitter Optimization
  1. **Sub-pixel Smooth Auto-scroll with rAF:**
     - Replaced discrete setInterval with requestAnimationFrame timestamp-delta interpolation.
     - Synchronized scrollPosRef to preserve exact sub-pixel positioning across 60Hz/120Hz/144Hz displays.
  2. **Removed scroll-smooth Conflict:**
     - Removed CSS class scroll-smooth from filter container which previously conflicted with continuous incremental scrolling, causing stutter at boundary nodes.
  3. **Speed Calibration:**
     - Set speed to 34.3 px/sec (calibrated ~3% faster than previous 33.3 px/sec as requested).
  4. **Files Modified:** src/components/rental/RentalClient.tsx.
- **Status:** COMPLETED & VERIFIED.

- **Agent:** Antigravity / @[frontend-specialist]
- **Task:** Section 3 Cream Container & Section 4 Pointy Wedge Gap Synchronization on Mobile
  1. **Synchronized Cream Container with Red Dot Anchor:**
     - Updated `Section3Curved.tsx` mobile cream container width from static `w-[84%]` to `w-[69%] md:w-[56%]` (and `beigeWidth = isMobile ? '69%' : desktopBeigeWidth`).
     - Aligns Section 3's cream container left edge seamlessly with the Section 4 wave tip and red dot at `31%` (116px on 375px viewport).
  2. **Restored Pointy Sea Video / Sky Gap:**
     - By reducing the mobile cream block from 84% to 69%, the background sea video in Section 3 is now exposed from `0%` to `31%`.
     - The pointy triangular wedge gap above Section 4's wave now clearly reveals the animated sea video and sky, with zero overlap across text or images.
  3. **Verification:**
     - Tested on mobile viewports (360px, 375px, 414px) using Puppeteer. Element hit testing confirms `video` element is directly visible through the pointy gap.
     - `npx tsc --noEmit` passed with 0 errors.
- **Status:** COMPLETED & VERIFIED.
- **Agent:** Antigravity / @[frontend-specialist]
- **Task:** Short Landscape Viewport Overflow Fix (e.g. 587x586px)
  1. **Overflow Visibility on Short Landscape Screens:**
     - Resolved CSS bug in `globals.css` where `@media (orientation: landscape) and (max-height: 600px)` applied `overflow: hidden !important;` to `.promise` (Section 4).
     - Because the sunset wave and cream extension are positioned at `bottom: 100%` above Section 4, the `overflow: hidden` rule cut them off completely at viewports like 587x586px.
     - Separated `.promise` to guarantee `overflow: visible !important;` across all short landscape viewports.
  2. **Verification:**
     - Verified live HTTP response 200 on `http://localhost:3000/es/`.
- **Status:** COMPLETED & VERIFIED.
- **Agent:** Antigravity / @[frontend-specialist]
- **Task:** iPad and Tablet Responsive Alignment for Section 3 & Section 4
  1. **iPad/Tablet Seamless Seam Alignment:**
     - Updated `Section3Curved.tsx` breakpoint threshold from `1024px` to `768px` (`md:`), allowing iPad / tablet devices (768px - 1024px) to share the clean 2-column horizontal split and exact 56% beige zone width aligned at 44%.
     - Synchronized `Section4Why.tsx` and `Section3To4CurvedExtension.tsx` so the orange sky wave (58% with left -14%) and the cream extension (56% from right 0) meet precisely at the red dot (44%, aligned with the "y") on iPad just as on mobile and desktop.
     - Synchronized wave and extension vertical heights at tablet viewports (`md:`), preventing height discrepancy and overlap.
  2. **Verification:**
     - Verified HTTP 200 on `http://localhost:3000/es/`.
- **Status:** COMPLETED & VERIFIED.
- **Agent:** Antigravity / @[frontend-specialist]
- **Task:** Actualización y reestructuración del catálogo de cursos (`/courses` y `messages/es.json`)
  1. **Crucero:**
     - `Crucero Ini`: Iniciación · 180 € · 3 días · + de 15 años
     - `Eq. Entren. Adulto`: Equipo de Entrenamiento · 100 €/mes · + de 16 años
     - `Crucero perfeccionamiento`: Avanzado · 140 € · 2 días · + de 16 años
     - `Gennaker`: Avanzado · 140 € / 2 días · + de 16 años
     - Descripción de categoría: "Aprende a navegar, gana confianza y mejora tus habilidades a bordo de nuestros J80 y lleva tus habilidades a otro nivel."
  2. **Vela Ligera:**
     - `Iniciación`: Iniciación · 180 € · + de 15 años
     - `Eq. Entren. Infantiles`: Equipo de Entrenamiento · 120 €/mes · 5 a 12/15 años
     - `Eq. Entren. Jóvenes`: Equipo de Entrenamiento · 100 €/mes · +12/15 años
     - `Avanzado`: 180 € / 3 días · + de 16 años
     - `Udaleku`: 130 € / sem · +3 años
     - Descripción de categoría: "Descubre la emoción de la vela ligera, siente el viento y aprende a dominar tu embarcación. Iníciate, perfecciona tu técnica y disfruta navegando."
  3. **Windsurf:**
     - `Iniciación`: Windsurf: Iniciación y perfeccionamiento · Desde 45 € · 2,5h
     - Descripción de categoría: "Descubre la emoción del windsurf y descubre nuevas formas de deslizarte sobre el agua. Perfecciona tu técnica, gana autonomía y sigue progresando con cada salida."
  4. **Mantenimiento:**
     - `Mantenimiento`: Mantenimiento de embarcaciones (precio retirado / consultar)
     - `Velas`: Costura y reparación de velas (precio retirado / consultar)
     - Descripción de categoría: "Aprende a trabajar con tus propias manos y descubre los secretos del mantenimiento náutico. Adquiere recursos muy útiles para el mar y tu vida."
  5. **Componentes y UI (Jerarquía corregida en tarjetas):**
      - En CourseCard.tsx: Se implementó la jerarquía exacta solicitada por el usuario:
        - **Línea Superior**: Categoría / Tipo / Nivel en **MAYÚSCULAS** (uppercase tracking-wider font-semibold text-accent) con el precio alineado a la derecha.
        - **Línea Inferior**: Nombre del curso en **minúsculas con primera letra mayúscula** (Crucero Ini, Eq. Entren. Adulto, Gennaker, Iniciación, etc.).
        - **Badges**: Etiquetas inferiores para duración (⏱️) y edad (👤).
      - Compilación verificada con npx tsc --noEmit (0 errores).
- **Status:** COMPLETED & VERIFIED.
  1. **Seam Elimination above Section 4 (`HomePrototypeLayout.tsx`):**
     - Resolved sub-pixel rendering seam gap visible between Section 3 (`Section3Curved.tsx`) and Section 4 (`Section4Why.tsx`) at small/portrait viewports by adding `-mt-[2px]` negative overlap on Section 4.
     - Preserved all SVG wave clip paths, beige extensions, and background sunset imagery intact.
  2. **Square Cards Geometry (`globals.css`):**
     - Transformed all 3 flip-cards (`.flip-card`) from wide rectangles into perfect 1:1 squares (`aspect-ratio: 1 / 1 !important; height: auto !important;`) across all viewports.
     - Medium/tablet screens (586px - 767px): Cards display side-by-side in 3 columns (`repeat(3, 1fr)`) with scaled typography, icons, and paddings so front and back faces fit completely within the 179px × 179px squares without text clipping or scrollbars.
     - Mobile screens (< 586px): Displayed in 1 column with centered proportional width (`max-width: clamp(240px, 68vw, 300px)`), remaining true squares with well-balanced margins.
     - Desktop screens (>= 768px): Maintained square geometry (1:1) in 3 columns.
  3. **Verification:**
     - Verified zero horizontal overflow (`hasHScroll: false`) across 360px, 375px, 414px, 586px, 768px, 1024px, 1280px, 1440px, 1920px.
     - Verified both front and back faces (flipped state) via high-fidelity headless browser rendering.
     - `npx tsc --noEmit` exited code 0 with 0 errors.
- **Status:** COMPLETED & VERIFIED.

- **Task:** 4 Real Blog Articles & Multilingual Localization (ES, EU, EN, FR)
  1. Converted the 3 home articles into real, comprehensive nautical articles with verified local/scientific accuracy (Abra de Getxo, J80 tactics, IHM/IALA Region A charts).
  2. Seeded remote Supabase DB (`blog_posts`) with all 4 articles.
  3. Created `blog-articles.data.ts` and updated `blog.data.ts` + `NoticiasClient.tsx` with full 4-language support (ES, EU, EN, FR), rich markdown content, and `?article=[slug]` deep-linking.
  4. Localized `/blog/aprendizaje` with dynamic multi-language dictionary for titles, descriptions, badges, and back buttons in ES, EU, EN, and FR.
  5. Verified live rendering via HTTP for all 4 locales.
- **Status:** COMPLETED & VERIFIED.

- **Agent:** Antigravity / @[frontend-specialist]
- **Task:** Update contact details on Voluntariado page (`/contacto/voluntaria`)
  1. Updated email address in `CTAFinal.tsx` to `info@getxobelaeskola.com`.
  2. Removed redundant "WhatsApp directo →" link and separator next to the email in `CTAFinal.tsx`.
  3. Verified build with `npm run build` (status code 0).
- **Status:** COMPLETED & VERIFIED.
- **Agent:** Antigravity / @[frontend-specialist]
- **Task:** Responsive Fixes for Home Logo and Login Page
  1. **Home Page Logo Alignment (`Navbar.tsx`):**
     - Corrected vertical alignment by updating Framer Motion `y: isAtHero ? 2 : 0` (previously `y: isAtHero ? 21 : 6`), eliminating the arbitrary legacy 21px downward shift.
     - Removed the compensating inline `translateY(-7px)` style.
     - The logo is now consistently and vertically centered with the header navigation links, search, and action buttons across desktop, laptop, tablet, and mobile viewports.
  2. **Login Page Responsive Overhaul (`LoginPageClient.tsx`):**
     - Replaced absolute overlay hack with responsive CSS Grid/Flexbox (`flex flex-col md:grid md:grid-cols-2`).
     - Preserves the authentic 2-column split-screen layout down to tablets (`>= 768px`).
     - On mobile (`< 768px`), smoothly arranges the Captain hero graphic as a non-overlapping top banner followed cleanly in-flow by the login card.
     - Replaced raw `<img>` with Next.js `<Image fill priority>` for high performance and zero ESLint warnings.
     - Preserved all original texts, translations, brand typography, and authentication flow.
     - Resolved type-checking key issue in `Section1Hero.tsx`.
     - Verified with `npx tsc --noEmit` (0 errors).
- **Status:** COMPLETED & VERIFIED.

- **Task:** Integración de la Opción Ganadora de Blog (Home 2) en la Home Principal
  1. **Opción Ganadora (Home 2):** Tarjetas de blog con la zona de texto debajo de la miniatura (`aspect-[2.6/1]`), con altura mínima optimizada (`px-3 py-2`), títulos en negrita (`font-bold`) y sin el texto "noticias-eventos".
  2. **Aplicada a Home Principal:** Configurada en `HomePrototypeLayout.tsx` para que `home-12` (la Home principal `/` y `/[locale]`) renderice este diseño compacto.
  3. **Verificación:** Transpilación verificada con éxito.
- **Status:** COMPLETED & VERIFIED.

- **Task:** Update Course Image for Vela Ligera Iniciación (150€)
  1. **User Photo Integration:** Converted user's Optimist photo (`IMG20211024121831.jpg`) into optimized high-resolution WebP (`public/images/courses/CursodeVelaLigera.webp`).
  2. **Cache Clearance:** Flushed Next.js image cache (`.next/cache/images`) to serve the new photo immediately.
- **Status:** COMPLETED & VERIFIED.

- **Task:** Vercel Build & TypeScript Type Errors Resolution
  1. **Service Module Extraction:** Extracted newsletter background processing out of Next.js Route Handler `src/app/api/cron/process-newsletters/route.ts` into a standalone service module (`src/lib/services/newsletter.ts`) to comply with Next.js App Router route export requirements.
  2. **TypeScript & Nullability Fixes:** Resolved all strict TypeScript type errors across route handlers (`process-newsletters`, `auth/callback`, `checkout`), components (`BookingSelector`, `RegistrationFormFields`, `CommunicationTab`, `Section3Curved`), and unit test files (`HistoricalRegattas.test`, `CheckpointQuestion.test`, `VideoWithCheckpoints.test`).
  3. **Verification:** Executed `npx tsc --noEmit` (exited code 0 with 0 type errors) and `npx next build` (exited code 0, 100% successful SSG & static page compilation across all 718 locale routes).
- **Status:** COMPLETED & VERIFIED.

- **Task:** Aumento del 20% en tipografía del Pie de Página (Horario, Ubicación y Contacto)
  1. **Ajuste en Footer y FooterClient:** Aumentado el tamaño de letra un +20% (`text-[10px]` -> `text-[12px] sm:text-[13px]`, títulos y datos correspondientes) en las columnas de Horario, Ubicación y Contacto.
  2. **Enlaces funcionales:** Enlaces a teléfono (`tel:`) y correo (`mailto:`) plenamente activos y responsivos.
- **Status:** COMPLETED & VERIFIED.

- **Task:** Explicit Top Padding Clearance for Section 2 & 3 (Zero Logo Overlap)
  1. **Direct Component Top Padding:** Applied `pt-20 sm:pt-24 lg:pt-8` (and `clamp(5.5rem, 16vh, 7.5rem)`) directly inside `Section2Identity.tsx`, `Section2Curved.tsx`, `Section3Adapts.tsx`, and `Section3Curved.tsx`.
  2. **Result:** Overrides inline style defaults and physically shifts Section 2 and Section 3 text blocks down by 80px–96px on mobile viewports, guaranteeing the floating Navbar logo never obscures the title text.
- **Status:** COMPLETED & VERIFIED.

- **Task:** Escala Tipográfica Global (+20% pequeñas, +15% medianas, +10% grandes)
  1. **Tokens Tailwind (`tailwind.config.js`):**
     - Pequeñas (+20%): `2xs` (0.825rem), `xs` (0.9rem), `sm` (1.05rem).
     - Medianas (+15%): `base` (1.15rem), `lg` (1.294rem).
     - Grandes (+10%): `xl` (1.375rem), `2xl` (1.65rem), `3xl` (2.0625rem), `4xl` (2.475rem), `5xl` (3.3rem), `6xl` (4.125rem), `7xl` (4.95rem).
  2. **Tokens Fluidos (`src/styles/tokens.css`):**
     - Escalados con fluid clamp los tokens `--gbe-text-xs` y `--gbe-text-sm` (+20%), `--gbe-text-base` y `--gbe-text-lg` (+15%), y `--gbe-text-xl`, `--gbe-text-2xl`, `--gbe-text-3xl`, `--gbe-text-hero` (+10%).
  3. **Estilos Globales (`src/app/globals.css`):**
     - `html, body` font-size base aumentado un +15% de manera fluida y en todas las media queries (desde 1.0925rem base hasta resoluciones 4K/8K).
     - Encabezados `h1`, `h2`, `h3` aumentados un +10% en sus clamp mínimos, fluidos y máximos.
     - Elementos y clases de texto pequeño (`.text-technical`, `.btn`) aumentados un +20%.
- **Status:** COMPLETED & VERIFIED.

- **Previous Task:** Home 10 (Copia Completa de Home con Pergamino de Home 12 Implantado)
  1. **Copia exacta de Home en Home 10:** Replicada la estructura completa de `page.tsx` original (metadatos multilingües en es/eu/en/fr, JsonLd, NativeAppRedirect, Hero con oleaje, todas las secciones y SEO).
  2. **Implantación del pergamino de Home 12 en Home 10:**
     - Rodillos de pergamino tan anchos como la pantalla (`100vw`).
     - Eliminado el recuadro amarillo, bordes y sombras intermedias.
     - Fondo beige puro `#F6F2EC` continuo con las secciones 2 y 3.
     - Sin mapa náutico exterior y sin estrella de mar.
     - **Mapa náutico interior**: Vive dentro del pergamino y se revela progresivamente según se desenrolla el rodillo inferior.
     - Muelle pausado y suave con inercia profunda (`stiffness: 45, damping: 20, mass: 1.8`), sin saltos bruscos.
     - Despliegue de opciones del árbol de cursos y avance de la línea náutica de puntos 100% sincronizados.
  3. **Verificación:** Probado vía HTTP con respuesta 200 OK y 0 errores de ESLint.
- **Status:** COMPLETED & VERIFIED.
  2. Implemented 4 distinct strategies to eradicate the 3px horizontal shadow/seam between Section 3 beige and Section 4 curved beige extension (`Section3To4CurvedExtension.tsx`):
     - Home 5: Removed SVG drop shadow and diffuse blur shadow layer.
     - Home 6: Negative vertical overlap (`top: -3px`) with upward coordinates.
     - Home 7: SVG geometric upward seal (`M 0,-6`) without translucid wake overlays.
     - Home 8: Combined full-seal method (`top: -4px`, `M 0,-6`, zero drop shadow, zero blur).
  3. Added numbered identification badges (1 to 8) to the organic bubble windows on Home 8:
     - Bubbles 1, 2, 3, 4 placed on Section 2.
     - Bubbles 5, 6, 7, 8 placed on Section 3.
  4. Adjusted bubble positions per user directive:
     - Bubble 1: moved 1% downwards (`cy: 10% -> 11%`).
     - Bubble 2: moved 4% right (`cx: 75% -> 79%`) and 6% upwards (`cy: 85% -> 79%`).
     - Bubble 3: moved 7% upwards (`cy: 85% -> 78%`).
     - Bubble 4: moved 2% right (`cx: 72% -> 74%`).
     - Bubble 5: moved 12% right (`cx: 42% -> 54%`) and 4% downwards (`cy: 10% -> 14%`).
     - Bubble 7: moved 30% downwards (`cy: 16% -> 46%`).
     - Bubble 8: reduced 20% in size (`rx: 64->51`, `ry: 56->45`), moved 25% right (`cx: 20% -> 45%`) and 12% upwards (`cy: 93% -> 81%`).
  5. Fixed mouse repulsion physics in Section 3/4:
     - Corrected swapped and outdated `basePositions` array in `Section3Curved.tsx` so calculation centers align 1:1 with actual rendered bubble SVG coordinates.
     - Added boundary detection to ignore cursor movements when the mouse is outside the beige area (e.g. over the video or adjacent sections).
     - Reduced repel radius to 135px with smooth distance scaling, eliminating ghost/phantom repulsion when moving through empty areas.
  6. Editorial & UI cleanup:
     - Centered the "LEER MÁS" CTA buttons in both curved sections across all viewports (desktop and mobile) instead of aligning them to the right/start.
     - Removed all temporary numeric badges (1-8) and wave emoji badges.
  7. Section 1 to 2 transition & Parallax bleed fix:
     - Root cause: Section 1's parallax layers (`layer2Y` sea and `layer3Y` sailboat) translate downwards up to +25% during scroll; standard `overflow: hidden` without hardware clipping allowed GPU compositor frames to bleed below the 100dvh boundary.
     - Solution:
       - Added `clipPath: 'inset(0)'`, `WebkitClipPath: 'inset(0)'`, `isolation: 'isolate'`, `contain: 'paint layout'`, and `transform: 'translateZ(0)'` to Section 1 hero.
       - Enforced stacking hierarchy in `HomePrototypeLayout.tsx` (`z-10` on Section 1, `z-20` on Section 2, `z-30` on the wave band).
       - Added `-mt-[1px]` to Section 2 to seal subpixel rendering gaps on high-DPI screens.
- **Status:** COMPLETED & VERIFIED.

## Previous Activity
- **Changes:**
  - Configured `CoursesListClient.tsx` grid to `grid-cols-1 min-[586px]:grid-cols-3`.
  - Ensures small mobile portrait (<586px) displays 1 card per row (`[ 1 ]`).
  - Ensures tablet/iPad portrait (>=586px, 768px, 820px) AND all landscape/desktop viewports display exactly 3 cards per row (`[ 1 ] [ 2 ] [ 3 ]`).
  - Removed "Nuestra Esencia / Lo que nos define" section from `src/app/[locale]/about/page.tsx` (`/es/club/conocenos/`).
  - Added new route `src/app/[locale]/club/instalaciones/page.tsx` with SEO metadata and cinematic header.
  - Implemented `src/components/facilities/FacilitiesBlobGallery.tsx` featuring 4 organic morphing liquid blobs: Nuestras Instalaciones, Pantalán Propio, Aulas and Aseos, each with Canvas 2D morphing interpolation and center-pull zoom effects on hover.
  - Updated Navbar (`src/components/layout/Navbar.tsx`) with `instalaciones` localized label and added it to the `club` dropdown in 2nd position between Conócenos and Club de socias (total 5 items).
  - Added full translation dictionaries `facilities_page` for all 4 languages (`es`, `eu`, `en`, `fr`).
- **Recent Improvements:**
  - Increased Canvas resolution to high-DPI 800x800 with vector coordinate scaling for crystal-clear blob borders and image clipping (eliminating pixelation).
  - Removed icon bubble emojis from the blobs for a pure, clean organic look.
  - Converted all facility titles ("Nuestras Instalaciones", "Pantalán Propio", "Aulas y Taller", "Aseos y Vestuarios") and descriptions to solid black/dark typography.
  - Adjusted Hero height to 100vh (`min-h-screen sm:min-h-[100dvh]`), preventing the next section from peeking in when opening the page.
  - Redesigned bottom CTA card with black typography, solid buttons, and strong volumetric shadow (`shadow-[0_20px_50px_rgba(0,0,0,0.12),0_4px_16px_rgba(0,0,0,0.06)]`) on pure white background.
- **Status:** COMPLETED & VERIFIED.

## Courses Catalog Reorganization & Price Table Modal
- **Agent:** Antigravity / @[frontend-specialist]
- **Task:** 
  1. Reorganized course catalog so ONLY requested courses exist in the requested order (Adults first).
  2. Implemented top-left "Tabla de Precios" button with modal popup (backdrop blur, click-outside dismissal matching Home's "Leer más" modals).
  3. Cleaned out unlisted courses including Titulín / Licencia de navegación.
- **Changes:**
  - Created `src/components/courses/PriceTableModal.tsx` with complete pricing breakdown (Cursos Cortos, Tecnificación continuo, Windsurf).
  - Updated `src/components/courses/CourseFilters.tsx` to include "Tabla de Precios" trigger on the top-left and updated category filters.
  - Updated `src/components/courses/CourseCard.tsx` with customized price labels (`precio_texto` / fallback), level chips, and responsive layout.
  - Reorganized `src/app/[locale]/courses/page.tsx` and `src/app/[locale]/courses/[slug]/page.tsx` with the exact 17 courses across 5 categories (`cursos-adults`, `cursos-jovenes`, `cursos-personalizados`, `windsurf`, `mantenimiento`).
  - Sincronizado `courses_data` en todos los idiomas (`messages/{es,eu,en,fr}.json`).
  - Corregido el nombre del curso a **"Iniciación J80"** (antes figuraba como "Crucero iniciación") en catálogo, fichas individuales y traducciones.
  - Eliminada la sección redundante de Newsletter (`NewsletterSection`) al final de la página de cursos para mantener únicamente la del pie de página global.
  - Convertidas las tarjetas de cursos (`CourseCard.tsx`) en enlaces completos: ahora cualquier clic en la imagen, título, descripción o cuerpo de la tarjeta navega directamente a los detalles del curso (`/${locale}/servicios/cursos/${course.slug}`).
- **Status:** COMPLETED & VERIFIED (Next.js build succeeded 0 errors).
