# PHASE 10C — TLS ROOT CA AUDIT

- **Environment Variables:** `GIT_SSL_CAINFO`, `GRPC_DEFAULT_SSL_ROOTS_FILE_PATH`, `http_proxy`, `https_proxy`, `NODE_EXTRA_CA_CERTS`, `PIP_CERT`, `SSL_CERT_FILE`.
- **System Clock:** `2026-12-20 01:18:22` (`w32tm` service not started: `0x80070426`).
- **Status:** **BLOCKED** — Authoritative root CA provenance cannot be verified without the network/system administrator. No unverified certificate was installed.
