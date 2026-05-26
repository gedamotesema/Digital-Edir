# ============================================
# STAGE 1: Dependencies
# ============================================
FROM node:20-alpine AS dependencies

# Security: Run as non-root user
USER node
WORKDIR /app

# Copy dependency manifests
COPY --chown=node:node package*.json ./
COPY --chown=node:node tsconfig.json ./

# Install production dependencies only
RUN npm ci --only=production && npm cache clean --force

# ============================================
# STAGE 2: Builder
# ============================================
FROM node:20-alpine AS builder

USER node
WORKDIR /app

# Copy dependencies from previous stage
COPY --chown=node:node --from=dependencies /app/node_modules ./node_modules
COPY --chown=node:node package*.json ./
COPY --chown=node:node tsconfig.json ./
COPY --chown=node:node src ./src

# Install dev dependencies for build
RUN npm ci

# Build TypeScript
RUN npm run build

# ============================================
# STAGE 3: Production
# ============================================
FROM node:20-alpine AS production

# Security: Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Create non-root user
USER node
WORKDIR /app

# Set environment
ENV NODE_ENV=production
ENV PORT=5000

# Copy production dependencies
COPY --chown=node:node --from=dependencies /app/node_modules ./node_modules
COPY --chown=node:node --from=builder /app/dist ./dist
COPY --chown=node:node --from=builder /app/package.json ./

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Expose application port
EXPOSE 5000

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]

# Start application
CMD ["node", "dist/app.js"]
