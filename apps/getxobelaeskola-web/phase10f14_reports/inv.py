import hashlib, json
from pathlib import Path
from collections import defaultdict

migs = sorted(Path("supabase/migrations").glob("*.sql"))
rows = []
groups = defaultdict(list)
for p in migs:
    h = hashlib.sha256(p.read_bytes()).hexdigest()
    sz = p.stat().st_size
    prefix = p.name.split("_", 1)[0]
    rows.append({"filename": p.name, "sha256": h, "size": sz, "prefix": prefix})
    groups[prefix].append(p.name)

dups = {k: v for k, v in groups.items() if len(v) > 1}
affected = sum(len(v) for v in dups.values())
print(f"Total files: {len(rows)}")
print(f"Duplicate timestamp groups: {len(dups)}")
print(f"Affected files: {affected}")
for k, v in sorted(dups.items()):
    print(f"  {k}: {len(v)} files -> {v}")

out = Path("phase10f14_reports")
out.mkdir(exist_ok=True)
(out / "migration_inventory.json").write_text(json.dumps({"total": len(rows), "dup_groups": dups, "affected": affected, "files": rows}, indent=2), encoding="utf-8")
