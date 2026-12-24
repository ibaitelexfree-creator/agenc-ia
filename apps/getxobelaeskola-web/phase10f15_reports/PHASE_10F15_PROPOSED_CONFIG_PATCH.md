# PHASE 10F-15 — PROPOSED CONFIG PATCH (NOT APPLIED)
```diff
--- a/supabase/config.toml
+++ b/supabase/config.toml
@@ -96,7 +96,7 @@
 # Email testing server. Emails sent with the local dev setup are not actually sent - rather, they
 # are monitored, and you can view the emails that would have been sent from the web interface.
-[inbucket]
+[local_smtp]
 enabled = true
 # Port to use for the email testing server web interface.
 port = 54324
```
- Changes only line 99 (`[inbucket]` -> `[local_smtp]`). Does not alter DB, migration, or remote settings.
