# ---- Stage 1: Build TypeScript ----
FROM node:22-alpine AS builder

WORKDIR /app

# Copy package manifests first to leverage Docker layer caching
COPY package*.json ./
RUN npm ci

# Copy TypeScript config and source code, then compile to dist/
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# ---- Stage 2: Production Runtime ----
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

# Install only production dependencies (no TypeScript, Vitest, etc.)
COPY package*.json ./
RUN npm ci --omit=dev

# Copy compiled JavaScript, Drizzle SQL migrations, and drizzle.config.ts
COPY --from=builder /app/dist ./dist
COPY drizzle ./drizzle

# Run as non-root 'node' user for security hardening
USER node

EXPOSE 3000

# Run Drizzle migrations against the database, then start the Express server
CMD ["sh", "-c", "node dist/migrate.js && node dist/server.js"]
