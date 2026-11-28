# ResolveAI Architecture Blueprint

## 1. System Overview
ResolveAI is an AI-powered consumer dispute resolution and guidance platform designed specifically for the Indian consumer rights ecosystem (governed by the Consumer Protection Act, 2019, Department of Consumer Affairs, and national consumer commissions/forums).

It provides an end-to-end informational, document-extraction, analysis, and formal complaint-letter drafting workflow. It does not provide legal representation or automate filing with governmental bodies; consumers inspect, edit, and approve all artifacts.

```
+-------------------------------------------------------------------------------+
|                               ResolveAI Client                                |
|          (React, TypeScript, Vite, Tailwind CSS, Lucide Icons, React Router)  |
+---------------------------------------+---------------------------------------+
                                        | HTTPS / REST / JSON
                                        v
+-------------------------------------------------------------------------------+
|                            ResolveAI Express API                              |
|   (Auth / RBAC, Complaints, Documents, AI Analysis, RAG Chat, Admin, Audit)   |
+-----------+---------------------------+---------------------------+-----------+
            |                           |                           |
            v                           v                           v
+-----------------------+   +-----------------------+   +-----------------------+
|      PostgreSQL       |   |      Redis Cache      |   |     MinIO / S3        |
|      + pgvector       |   |     + BullMQ Queues   |   |    Private Storage    |
| (Prisma ORM, Chunks)  |   |  (Job Coordination)   |   | (Evidence Documents)  |
+-----------------------+   +-----------+-----------+   +-----------------------+
                                        |
                                        v
                            +-----------------------+
                            |   BullMQ Worker(s)    |
                            | (PDF/OCR Extraction,  |
                            |  Gemini AI Synthesis, |
                            |  Knowledge Ingestion) |
                            +-----------+-----------+
                                        |
                                        v
                            +-----------------------+
                            |   Google Gemini API   |
                            | (Structured Analysis, |
                            |  Embeddings, Letters) |
                            +-----------------------+
```

## 2. Process Separation
- **`client`**: Single Page Application (SPA) served via Vite dev server or static CDN in production.
- **`server`**: Modular Express monolith hosting REST endpoints under `/api/v1`, enforcing authentication, RBAC, input validation, and transactional database updates.
- **`workers`**: Dedicated asynchronous background job processor utilizing BullMQ and Redis for heavy workloads (PDF parsing, OCR fallback, vector embedding generation, external Gemini API calls).
- **`packages/shared`**: Shared TypeScript types, Zod schemas, constants, and utilities shared across client, server, and workers.

## 3. Storage & AI Strategy
- **Relational Data**: PostgreSQL 16+ via Prisma ORM for relational integrity, constraints, transactions, and immutable event logs.
- **Vector Embeddings**: PostgreSQL with the `pgvector` extension for cosine distance similarity search over knowledge chunks.
- **Object Storage**: S3-compatible private storage (MinIO locally) with signed/controlled access URLs. No public read access to uploaded evidence.
- **AI Processing**: Google Gemini API via official `@google/genai` or `@google/generative-ai` SDK. Structured schema enforcement via Zod validation. Grounded RAG with strict citation attribution.
