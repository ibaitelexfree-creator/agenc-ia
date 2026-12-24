#!/bin/bash
set -euo pipefail

# Configuration (override via environment variables; never hardcode secrets)
VPS_USER="${VPS_USER:-deploy}"
VPS_IP="${VPS_IP:?ERROR: VPS_IP environment variable is required}"
REMOTE_PATH="${REMOTE_PATH:-/opt/getxo-sailing}"
SSH_KEY="${SSH_KEY:-$HOME/.ssh/hostinger_getxo}"
HEALTHCHECK_URL="${HEALTHCHECK_URL:-http://127.0.0.1:3000/api/health}"
BACKUP_TAG="pre-deploy-$(date +%Y%m%d-%H%M%S)"

echo "🔍 Running preflight checks..."

if [ ! -f "$SSH_KEY" ]; then
  echo "❌ ERROR: SSH key not found at $SSH_KEY" >&2
  exit 1
fi

if ! command -v rsync >/dev/null 2>&1; then
  echo "❌ ERROR: rsync is required" >&2
  exit 1
fi

if ! ssh -i "$SSH_KEY" -o BatchMode=yes -o ConnectTimeout=10 "$VPS_USER@$VPS_IP" "echo ok" >/dev/null 2>&1; then
  echo "❌ ERROR: Cannot connect to $VPS_USER@$VPS_IP via SSH" >&2
  exit 1
fi

# Verify remote .env exists and is non-empty (NEVER transfer local .env.local to production)
if ! ssh -i "$SSH_KEY" "$VPS_USER@$VPS_IP" "test -s '$REMOTE_PATH/.env'"; then
  echo "❌ ERROR: Remote $REMOTE_PATH/.env is missing or empty. Provision it securely on the VPS before deploying." >&2
  exit 1
fi

echo "✅ Preflight checks passed."
echo "📸 Creating remote rollback snapshot ($BACKUP_TAG)..."

ssh -i "$SSH_KEY" "$VPS_USER@$VPS_IP" bash -s -- "$REMOTE_PATH" "$BACKUP_TAG" << 'EOF'
set -euo pipefail
REMOTE_PATH="$1"
BACKUP_TAG="$2"
mkdir -p "$REMOTE_PATH"
cd "$REMOTE_PATH"
if docker compose ps -q web >/dev/null 2>&1 && [ -n "$(docker compose ps -q web)" ]; then
  CURRENT_IMG=$(docker inspect --format='{{.Image}}' "$(docker compose ps -q web)" 2>/dev/null || true)
  if [ -n "$CURRENT_IMG" ]; then
    docker tag "$CURRENT_IMG" "getxo-web:$BACKUP_TAG" || true
    echo "$BACKUP_TAG" > .last_backup_tag
  fi
fi
EOF

echo "📦 Syncing application files (safe rsync without blind --delete)..."
rsync -az \
  -e "ssh -i $SSH_KEY" \
  --exclude node_modules \
  --exclude .next \
  --exclude .git \
  --exclude ".env*" \
  --exclude public/uploads \
  ./ \
  "$VPS_USER@$VPS_IP:$REMOTE_PATH/"

echo "🚀 Deploying and verifying health..."
if ! ssh -i "$SSH_KEY" "$VPS_USER@$VPS_IP" bash -s -- "$REMOTE_PATH" "$HEALTHCHECK_URL" << 'EOF'
set -euo pipefail
REMOTE_PATH="$1"
HEALTHCHECK_URL="$2"
cd "$REMOTE_PATH"
chmod 600 .env
docker compose up -d --build --remove-orphans

echo "⏳ Waiting for service healthcheck..."
for i in $(seq 1 12); do
  if curl -fsS "$HEALTHCHECK_URL" >/dev/null 2>&1; then
    echo "✅ Healthcheck passed!"
    docker image prune -f >/dev/null 2>&1 || true
    exit 0
  fi
  sleep 5
done

echo "❌ Healthcheck failed!" >&2
exit 1
EOF
then
  echo "⚠️ Deployment failed! Initiating automatic rollback..." >&2
  ssh -i "$SSH_KEY" "$VPS_USER@$VPS_IP" bash -s -- "$REMOTE_PATH" << 'EOF'
set -euo pipefail
cd "$1"
if [ -f .last_backup_tag ]; then
  TAG=$(cat .last_backup_tag)
  echo "Rolling back to image getxo-web:$TAG..."
  docker tag "getxo-web:$TAG" getxo-web:latest || true
  docker compose up -d --no-build --remove-orphans
fi
EOF
  exit 1
fi

echo "✅ Deploy completed successfully."
