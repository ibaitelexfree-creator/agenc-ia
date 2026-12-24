from pathlib import Path

OUT = Path("phase05_reports")
OUT.mkdir(exist_ok=True)

def write_pdf(md_text: str, pdf_path: Path):
    lines = []
    for raw in md_text.splitlines():
        raw = raw.encode("latin-1", "replace").decode("latin-1")
        while len(raw) > 90:
            lines.append(raw[:90])
            raw = raw[90:]
        lines.append(raw)

    pages = [lines[i:i+55] for i in range(0, max(1, len(lines)), 55)]
    objs = []
    objs.append(b"1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n")
    kids = " ".join(f"{4 + i*2} 0 R" for i in range(len(pages)))
    objs.append(f"2 0 obj << /Type /Pages /Kids [{kids}] /Count {len(pages)} >> endobj\n".encode())
    objs.append(b"3 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Courier >> endobj\n")

    for i, page_lines in enumerate(pages):
        page_id = 4 + i * 2
        content_id = page_id + 1
        stream_lines = ["BT /F1 9 Tf 40 760 Td 13 TL"]
        for ln in page_lines:
            esc = ln.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
            stream_lines.append(f"({esc}) Tj T*")
        stream_lines.append("ET")
        stream = "\n".join(stream_lines).encode("latin-1")
        objs.append(
            f"{page_id} 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] "
            f"/Resources << /Font << /F1 3 0 R >> >> /Contents {content_id} 0 R >> endobj\n".encode()
        )
        objs.append(
            f"{content_id} 0 obj << /Length {len(stream)} >> stream\n".encode()
            + stream
            + b"\nendstream endobj\n"
        )

    pdf = bytearray(b"%PDF-1.4\n")
    offsets = []
    for obj in objs:
        offsets.append(len(pdf))
        pdf.extend(obj)
    xref_pos = len(pdf)
    pdf.extend(f"xref\n0 {len(objs)+1}\n0000000000 65535 f \n".encode())
    for off in offsets:
        pdf.extend(f"{off:010d} 00000 n \n".encode())
    pdf.extend(f"trailer << /Size {len(objs)+1} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode())
    pdf_path.write_bytes(pdf)

doc = """# PHASE 05A.2 — SUPABASE POSTGRESQL CONNECTION DISCOVERY

## 1. Architecture Discovery
Getxo Bela Eskola uses **Remote Supabase Cloud** (Option B):
- **Production (`getxo-web`)**: `NEXT_PUBLIC_SUPABASE_URL=https://xbledhifomblirxurtyv.supabase.co`
- **DEVELOP (`getxo-web-develop`)**: `NEXT_PUBLIC_SUPABASE_URL=https://xbledhifomblirxurtyv.supabase.co`
- Both Production and DEVELOP share the same Supabase Cloud project (`xbledhifomblirxurtyv`) and connect via Supabase REST/JS APIs, not direct PostgreSQL (`pg`).

## 2. Secret Discovery
Inspected `getxo-web`, `getxo-web-develop`, `getxo-web-staging`, `/opt/getxo-sailing/.env*`, `/opt/getxo-production/`, and `/opt/getxo-staging/`:
- **No `DATABASE_URL`, `POSTGRES_URL`, `SUPABASE_DB_URL`, or `POSTGRES_PASSWORD` is stored on the VPS** for project `xbledhifomblirxurtyv`.
- `/opt/getxo-sailing/.env` has `NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:3000` (a local placeholder) and no `DATABASE_URL`.

## 3. Unresolved Questions & Recommended Next Action
- **Unresolved:** The Supabase PostgreSQL database password (and preferred pooler/direct host) for project `xbledhifomblirxurtyv` is not present on the VPS.
- **Recommended Action:** Provide the authentic Supabase PostgreSQL `DATABASE_URL` from the Supabase Dashboard (Project `xbledhifomblirxurtyv` -> Settings -> Database -> Connection string) to proceed with Phase 05B/05C.

## 4. Acceptance Decision
**PARTIALLY IDENTIFIED — USER INPUT REQUIRED.**
"""

(OUT / "PHASE_05A2_DATABASE_DISCOVERY.md").write_text(doc, encoding="utf-8")
write_pdf(doc, OUT / "PHASE_05A2_DATABASE_DISCOVERY.pdf")
print("Generated PHASE_05A2_DATABASE_DISCOVERY.md and .pdf")
