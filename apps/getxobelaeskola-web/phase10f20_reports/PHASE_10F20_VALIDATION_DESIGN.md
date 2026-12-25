# PHASE 10F-20 — VALIDATION DESIGN
Compare reconstructed local DB against canonical dump on: object counts, table/column definitions, constraints, indexes, function signatures, triggers, RLS enabled state & policies, grants (flagging any unexpected `anon`/`authenticated` `TRUNCATE`/write grants), and extensions.
