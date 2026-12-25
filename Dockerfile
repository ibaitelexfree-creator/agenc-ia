# -----------------------------
# Stage 1: Dependencies
# -----------------------------
FROM node:22-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json package-lock.json ./
# Cache npm dependencies
RUN --mount=type=cache,target=/root/.npm \
    npm ci --legacy-peer-deps

# -----------------------------
# Stage 2: Builder
# -----------------------------
FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1

# ----- BUILD ARGS (Public / Non-Sensitive Only) -----
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ARG NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
ARG NEXT_PUBLIC_APP_URL

# ----- ENV VARS (Public Build Configuration Only) -----
ENV NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY}
ENV NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=${NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY}
ENV NEXT_PUBLIC_APP_URL=${NEXT_PUBLIC_APP_URL}

# Cache Next.js build cache
RUN --mount=type=cache,target=/app/apps/getxobelaeskola-web/.next/cache \
    echo "NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co" > apps/getxobelaeskola-web/.env.local && \
    echo "NEXT_PUBLIC_SUPABASE_ANON_KEY=placeholder" >> apps/getxobelaeskola-web/.env.local && \
    export NODE_OPTIONS="--max-old-space-size=4096" && \
    npm run build --workspace=apps/getxobelaeskola-web

# -----------------------------
# Stage 3: Runner
# -----------------------------
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy and set ownership in one go
COPY --from=builder --chown=nextjs:nodejs /app/apps/getxobelaeskola-web/public ./apps/getxobelaeskola-web/public
COPY --from=builder --chown=nextjs:nodejs /app/apps/getxobelaeskola-web/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/apps/getxobelaeskola-web/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nextjs:nodejs /app/apps/getxobelaeskola-web/.next/static ./apps/getxobelaeskola-web/.next/static
COPY --from=builder --chown=nextjs:nodejs /app/apps/getxobelaeskola-web/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/apps/getxobelaeskola-web/messages ./apps/getxobelaeskola-web/messages

# Ensure public/images exists and is writable
RUN mkdir -p apps/getxobelaeskola-web/public/images && chown -R nextjs:nodejs apps/getxobelaeskola-web/public/images

USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000', (r) => process.exit(r.statusCode < 500 ? 0 : 1))"

CMD ["sh", "-c", "if [ -f apps/getxobelaeskola-web/server.js ]; then exec node apps/getxobelaeskola-web/server.js; else exec node server.js; fi"]
