import re, json
from pathlib import Path

migs = sorted(Path("supabase/migrations").glob("*.sql"))
created_at = {}  # table -> (idx, filename)
creates_by_mig = []
refs_by_mig = []

re_create_tbl = re.compile(r'CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:public\.)?([a-zA-Z0-9_]+)', re.I)
re_ref_tbl = re.compile(r'(?:REFERENCES|ALTER\s+TABLE\s+(?:IF\s+EXISTS\s+)?|ON\s+TABLE\s+|INSERT\s+INTO\s+|UPDATE\s+|FROM\s+|JOIN\s+)(?:public\.)?([a-zA-Z0-9_]+)', re.I)

for idx, p in enumerate(migs):
    txt = p.read_text(encoding="utf-8", errors="replace")
    txt_nocomment = re.sub(r'--[^\n]*', '', txt)
    ctbls = sorted(set(m.lower() for m in re_create_tbl.findall(txt_nocomment)))
    for t in ctbls:
        if t not in created_at:
            created_at[t] = (idx, p.name)
    creates_by_mig.append((idx, p.name, ctbls))

    rtbls = sorted(set(m.lower() for m in re_ref_tbl.findall(txt_nocomment)))
    refs_by_mig.append((idx, p.name, rtbls))

conflicts = []
for idx, name, rtbls in refs_by_mig:
    for t in rtbls:
        if t in created_at:
            c_idx, c_name = created_at[t]
            if c_idx > idx:
                conflicts.append((idx, name, t, c_idx, c_name))

print(f"Total migrations: {len(migs)}, Unique tables created: {len(created_at)}, Forward-reference conflicts: {len(conflicts)}")
for idx, name, t, c_idx, c_name in conflicts[:25]:
    print(f"  [{idx}] {name} -> references '{t}' (created later at [{c_idx}] {c_name})")

out = Path("phase10f19_reports")
out.mkdir(exist_ok=True)
(out / "deps.json").write_text(json.dumps({"total": len(migs), "tables": len(created_at), "conflicts": conflicts}, indent=2), encoding="utf-8")
