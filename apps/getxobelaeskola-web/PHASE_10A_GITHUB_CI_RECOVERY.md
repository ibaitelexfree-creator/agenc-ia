# PHASE 10A — GITHUB CI RECOVERY

- **GitHub CLI (`gh auth status`):** **BLOCKED** — `The token in keyring is invalid` for `ibaitelexfree-creator` (`gh auth refresh -h github.com` required).
- **TLS (`gh workflow list`):** **BLOCKED** — `tls: failed to verify certificate: x509: certificate signed by unknown authority`.
- **Policy:** TLS verification was NOT disabled (`GIT_SSL_NO_VERIFY=true` not used).
- **Operator Action Required:** Re-authenticate `gh` CLI in an environment with valid TLS root CA trust, then trigger `.github/workflows/linux-ci-recovered.yml`.
