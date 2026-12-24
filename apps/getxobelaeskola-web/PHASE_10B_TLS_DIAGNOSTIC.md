# PHASE 10B — TLS DIAGNOSTIC

- **Environment Variables Detected:** `GIT_SSL_CAINFO`, `GRPC_DEFAULT_SSL_ROOTS_FILE_PATH`, `http_proxy`, `https_proxy`, `NODE_EXTRA_CA_CERTS`, `PIP_CERT`, `SSL_CERT_FILE`.
- **Git Config:** `http.sslbackend openssl` (`C:/Users/User/.gitconfig`), `http.sslverify false` (`C:/Users/User/.gitconfig`).
- **GitHub CLI TLS Result:** **FAIL** (`x509: certificate signed by unknown authority`).
- **Policy:** No TLS bypasses (`GIT_SSL_NO_VERIFY=true`, `--insecure`) were used.
- **Operator Action Required:** Install the authoritative proxy/corporate root CA into the Windows Trusted Root Certification Authorities store (or point `SSL_CERT_FILE` to the verified CA bundle).
