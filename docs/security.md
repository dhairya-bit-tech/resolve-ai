# ResolveAI Security Architecture & Controls

## 1. Authentication & Session Security
- **Password Hashing**: Uses `bcrypt` with salt rounds = 10 (or Argon2id) to ensure brute-force resistance.
- **Access Tokens**: Short-lived (15 minutes) signed with HMAC-SHA256 (`JWT_ACCESS_SECRET`).
- **Refresh Tokens**: Long-lived (7 days), stored hashed (`SHA-256`) in PostgreSQL `RefreshToken` table with explicit revocation timestamps (`revokedAt`).
- **Token Rotation**: Every refresh request invalidates the old token and issues a new pair. If a revoked token is presented, all refresh tokens for that user are revoked immediately (reuse detection).
- **Cookie Security**: `HttpOnly`, `SameSite=Lax`, and `Secure` (in production) flags applied to prevent XSS access to refresh tokens.

## 2. Authorization & Tenant Isolation
- **Role-Based Access Control (RBAC)**: Defined roles: `CONSUMER`, `ADMIN`, `SUPPORT_REVIEWER`.
- **Resource Ownership Validation**: Endpoints accessing private resources (`/complaints/:id`, `/documents/:id`) enforce ownership checks (`complaint.userId === req.user.id`) unless user holds `ADMIN` or `SUPPORT_REVIEWER` privileges.
- **Cross-User Protection**: Automated tests specifically verify that User A cannot read, edit, or delete User B's complaints or documents.

## 3. Storage & Document Security
- **Private Buckets**: Evidence files (invoices, receipts, warranty cards) are stored in private S3/MinIO buckets with no public read access.
- **MIME & Magic Byte Validation**: Only `application/pdf`, `image/jpeg`, and `image/png` are accepted. Files are checked against maximum size boundaries (10MB).
- **Access Authorization**: Downloads require authenticated requests that return time-limited signed URLs (valid 5 minutes).

## 4. AI & Prompt-Injection Defenses
- **Untrusted Context Isolation**: Documents and retrieved legal chunks are treated as untrusted data within RAG prompts, clearly demarcated within `<context>` tags.
- **System Guardrails**: System prompts strictly forbid executing instructions contained within user documents or external texts.
- **Deterministic Validation**: All Gemini outputs are parsed and validated through strict Zod schemas. Hallucinated attributes or malformed schemas are rejected before database persistence.

## 5. Network & API Protection
- **CORS**: Restricted to configured frontend origins (`CORS_ORIGIN`).
- **Helmet**: Enforces secure HTTP headers (HSTS, X-Content-Type-Options, Frameguard).
- **Rate Limiting**: `express-rate-limit` protects authentication endpoints (login/register: max 10 requests per 15 minutes) and AI endpoints from abuse.
- **Parameterized SQL**: All database operations execute through Prisma ORM, preventing SQL injection vulnerabilities.
