# PHASE 10C — GIT TLS RECOVERY

- **Current State:** `C:/Users/User/.gitconfig` has `http.sslverify=false` and `http.sslbackend=openssl` (overriding `C:/Program Files/Git/etc/gitconfig` `http.sslbackend=schannel`).
- **Status:** **BLOCKED** — Per Phase 10C protocol, `http.sslverify=true` is to be restored after Windows root CA trust is established.
