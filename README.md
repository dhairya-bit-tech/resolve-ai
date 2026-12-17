# ResolveAI – AI-Powered Consumer Dispute Resolution Platform

ResolveAI is a production-grade full-stack consumer dispute assistance and resolution platform designed for the Indian consumer rights ecosystem. It leverages Google Gemini AI, PostgreSQL with `pgvector` semantic retrieval, and asynchronous background queues (BullMQ + Redis) to empower consumers in understanding their statutory rights under the **Consumer Protection Act, 2019**, extracting evidence from purchase documents, and generating formal complaint notices.

---

## 🌐 Live Demo

- **Live Web Application**: https://resolveai-india-app.netlify.app
- **Live API Base**: https://resolveai-india-app.netlify.app/api/v1
- **Health Check**: https://resolveai-india-app.netlify.app/health
- **Quick Demo Access**: Open the `/login` page and use the **1-Click Demo Login** buttons (Consumer, Admin, or Reviewer) to explore complaint workflows, AI gap analysis, legal notice generation, and the CPA 2019 RAG assistant.

---

## 🏗️ Architecture & Technology Stack

- **Monorepo Layout**:
  - `client/`: React 18, Vite, TypeScript, Tailwind CSS, Lucide icons, React Router v6, TanStack Query.
  - `server/`: Node.js, Express.js, TypeScript, Prisma ORM, Zod validation, JWT with token rotation.
  - `workers/`: BullMQ asynchronous background workers for document OCR/parsing and Gemini AI embeddings.
  - `packages/shared/`: Shared domain models, validation schemas, and constants.
  - `prisma/`: PostgreSQL schema with `pgvector` support and seed data.
- **Database & Semantic Engine**: PostgreSQL 16+ with `pgvector` for cosine similarity RAG search.
- **Queue & Cache**: Redis 7+ and BullMQ.
- **Storage**: MinIO (local) / S3-compatible private object storage for user invoices and receipts.
- **AI Models**: Google Gemini 1.5 (`gemini-1.5-flash` / `gemini-1.5-pro`) and `text-embedding-004`.

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js**: v20 or higher
- **Docker & Docker Compose** (for PostgreSQL, Redis, and MinIO)
- **Google Gemini API Key** (optional for local mock testing; required for live AI extraction and RAG)

### 2. Environment Configuration
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Ensure database credentials, JWT secrets, and `GEMINI_API_KEY` are populated.

### 3. Launch Infrastructure Services
Start PostgreSQL (with `pgvector`), Redis, and MinIO:
```bash
docker compose up -d
```

### 4. Install Dependencies & Build
Install all workspace dependencies from root:
```bash
npm install
```

Generate Prisma Client and compile shared packages:
```bash
npm run prisma:generate
npm --workspace=packages/shared run build
```

Run database migrations and initial seed:
```bash
npm run prisma:migrate
npm run prisma:seed
```

### 5. Run the Application
Start backend, workers, and frontend concurrently:
```bash
npm run dev
```

- **Frontend Application**: `http://localhost:5173`
- **Backend REST API**: `http://localhost:5000/api/v1`
- **API Health Check**: `http://localhost:5000/health`
- **MinIO Console**: `http://localhost:9001` (User: `minioadmin` / Pass: `minioadmin`)

---

## 🛡️ Security & Compliance
- **Informational Platform Notice**: ResolveAI provides document generation and statutory guidance. It does not provide legal representation or file automated cases with government consumer commissions.
- **Strict Data Ownership**: Row-level ownership validation prevents cross-user document or complaint access.
- **Private Evidence Vault**: User invoices and receipts are stored in private buckets and accessed only via short-lived signed URLs.
