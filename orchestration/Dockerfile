# Dockerfile for Orchestrator Gateway
FROM node:22-alpine AS builder

WORKDIR /app

# Install build dependencies for better-sqlite3 and other native modules
RUN apk add --no-cache python3 make g++

COPY orchestration/package*.json ./
RUN npm ci --omit=dev

FROM node:22-alpine AS runtime

WORKDIR /app

COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node orchestration/ .

USER node

EXPOSE 3323

ENV PORT=3323
ENV NODE_ENV=production

HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3323/health', (r) => process.exit(r.statusCode === 200 ? 0 : 1))"

CMD ["node", "index.js"]
