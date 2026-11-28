# ResolveAI – Automated Testing Architecture

This directory houses the end-to-end testing suite for ResolveAI alongside documentation for running tests across all application layers.

## 1. Test Pyramid Overview

| Layer | Framework | Scope | Command |
| :--- | :--- | :--- | :--- |
| **Unit & Schemas** | Vitest | Zod schemas, JWT signing, bcrypt hashing, cosine similarity | `npm --workspace=server run test` |
| **API Integration** | Supertest + Vitest | Express REST routes, authentication guards, status state machines, document validation | `npm --workspace=server run test` |
| **End-to-End (E2E)** | Playwright | Full browser user journeys (Login, Dispute Creation, RAG Assistant, Notice Generation, Admin Portal) | `npx playwright test` |

---

## 2. Running E2E Tests with Playwright

### Prerequisites
Ensure the development infrastructure and servers are running:

```powershell
# 1. Start Database, Redis, MinIO
docker compose up -d

# 2. Run Prisma Migrations and Seed
npx prisma migrate dev --name init
npx prisma db seed

# 3. Start API Server (Port 5000) & Client (Port 5173)
npm run dev
```

### Running the E2E Suite
```powershell
# Run all Playwright tests headlessly
npx playwright test --config=tests/e2e/playwright.config.ts

# Run with interactive UI mode
npx playwright test --config=tests/e2e/playwright.config.ts --ui
```

---

## 3. Test Suites Catalog

1. `server/src/__tests__/schemas.test.ts`: Zod schema validation for user registration, complaints, transitions, document extractions, AI analyses, and formal letters.
2. `server/src/__tests__/auth.test.ts`: Password hashing with bcrypt, JWT token generation, refresh token rotation, and invalid signature rejection.
3. `server/src/__tests__/complaints.test.ts`: State machine transitions (`DRAFT` → `SUBMITTED` → `UNDER_REVIEW` → `RESOLVED` → `CLOSED`), forbidden transition prevention, and atomic transaction checks.
4. `server/src/__tests__/documentIntelligence.test.ts`: MIME type validation, file size limits, and deterministic regex invoice fallback parsing.
5. `server/src/__tests__/aiAnalysis.test.ts`: Gemini dispute analysis, CPA 2019 statutory ground extraction, and feedback rating limits.
6. `server/src/__tests__/rag.test.ts`: 768-dimensional query vector generation, cosine similarity mathematical accuracy, and threshold-based refusal handling.
7. `server/src/__tests__/letterGeneration.test.ts`: Formal 15-day cure notice generation, rejection of missing statutory clauses, and valid HTML notice generation with consumer verification disclaimers.
8. `server/src/__tests__/notificationsReminders.test.ts`: User notification inbox types and scheduled reminder datetime validation.
9. `server/src/__tests__/app.test.ts`: Health, readiness, and baseline API metadata endpoints.
10. `tests/e2e/dispute-workflow.spec.ts`: Complete browser-driven end-to-end journey.
