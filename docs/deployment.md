# ResolveAI Production Deployment Guide

## Target Architecture
- **Frontend SPA**: Vercel / Cloudflare Pages / AWS CloudFront + S3
- **Backend API & BullMQ Worker**: Render / Railway / AWS ECS / Google Cloud Run
- **Database**: Managed PostgreSQL 16+ with `pgvector` enabled (Supabase / AWS RDS / Neon / Railway)
- **Cache & Queue**: Managed Redis 7+ (Upstash / AWS ElastiCache / Redis Cloud)
- **Object Storage**: AWS S3 / Cloudflare R2 / MinIO (private bucket with CORS for direct upload)

---

## 1. Database Setup & Migrations
1. Provision PostgreSQL 16+ instance.
2. Enable pgvector:
   ```sql
   CREATE EXTENSION IF NOT EXISTS vector;
   ```
3. Run Prisma migration:
   ```bash
   npx prisma migrate deploy
   ```
4. Run initial seed (Admin user and statutory knowledge sources):
   ```bash
   npx ts-node prisma/seed.ts
   ```

---

## 2. Environment Variables Checklist
Ensure all production secrets are configured:
- `NODE_ENV=production`
- `PORT=5000`
- `DATABASE_URL=postgresql://...`
- `REDIS_HOST=...`
- `REDIS_PORT=...`
- `REDIS_PASSWORD=...`
- `JWT_ACCESS_SECRET=<64-char-random-hex>`
- `JWT_REFRESH_SECRET=<64-char-random-hex>`
- `GEMINI_API_KEY=<Google AI Studio Key>`
- `STORAGE_ENDPOINT=s3.amazonaws.com`
- `STORAGE_USE_SSL=true`
- `STORAGE_ACCESS_KEY=...`
- `STORAGE_SECRET_KEY=...`
- `STORAGE_BUCKET=resolveai-production-documents`
- `CORS_ORIGIN=https://app.resolveai.in`

---

## 3. Containerized Deployment (Docker)
Build images using the provided multi-stage Dockerfiles:
```bash
docker build -t resolveai-server -f server/Dockerfile .
docker build -t resolveai-workers -f workers/Dockerfile .
docker build -t resolveai-client -f client/Dockerfile .
```
Run with Docker Compose:
```bash
docker compose -f docker-compose.prod.yml up -d
```
