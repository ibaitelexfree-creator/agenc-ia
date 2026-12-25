# PHASE 10F-11 — MIGRATION REPAIR STRATEGIES

- **Strategy A (Rename all 41 duplicate-timestamp files):** Score 6.5/10 (breaks alignment with production `schema_migrations` history).
- **Strategy B (Clean baseline for fresh DEVELOP):** Score 8.0/10 (fast for DEVELOP, preserves archive).
- **Strategy C (Hybrid — Recommended):** Score **9.0/10** — Preserve historical migrations untouched for production compatibility; generate/verify a clean baseline or deterministic sequence for fresh DEVELOP provisioning in a disposable instance first.
