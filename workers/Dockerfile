# Multi-stage build for ResolveAI Background Workers
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY packages/shared/package*.json ./packages/shared/
COPY workers/package*.json ./workers/
COPY prisma ./prisma

RUN npm ci

COPY packages/shared ./packages/shared
COPY workers ./workers

RUN npm --workspace=packages/shared run build
RUN npx prisma generate
RUN npm --workspace=workers run build

# Production runner stage
FROM node:20-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
COPY packages/shared/package*.json ./packages/shared/
COPY workers/package*.json ./workers/
COPY prisma ./prisma

RUN npm ci --omit=dev

COPY --from=builder /app/packages/shared/dist ./packages/shared/dist
COPY --from=builder /app/workers/dist ./workers/dist
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma

CMD ["node", "workers/dist/worker.js"]
