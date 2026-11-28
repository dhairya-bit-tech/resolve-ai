# Database Architecture & Entity Relationships

## Database Engine: PostgreSQL 16+ with `pgvector`
Managed via **Prisma ORM** with custom SQL migrations for vector index creation.

## Entity Overview & Relationships

1. **User**: Authentication credentials, roles (`CONSUMER`, `ADMIN`, `SUPPORT_REVIEWER`), email verification status.
   - 1-to-many: `RefreshToken`, `Complaint`, `Document`, `AIGeneration`, `ComplaintDraftVersion`, `Conversation`, `Notification`, `Reminder`, `AIFeedback`, `AuditLog`.
2. **RefreshToken**: Hashed refresh tokens for secure session rotation.
3. **Complaint**: The central dispute entity.
   - Statuses: `DRAFT`, `SUBMITTED`, `UNDER_REVIEW`, `WAITING_FOR_RESPONSE`, `RESOLVED`, `CLOSED`.
   - 1-to-many: `ComplaintEvent` (immutable status history), `Document`, `AIGeneration`, `ComplaintDraftVersion`, `Reminder`.
4. **ComplaintEvent**: Immutable ledger of state changes, actor ID, previous status, new status, and description.
5. **Document**: Uploaded files linked to a complaint and owner.
   - 1-to-1: `DocumentExtraction` (extracted text, parsed merchant, amount, dates, confidence score).
6. **AIGeneration**: Audit record of Gemini calls (complaint analysis, letter synthesis), token usage, prompt inputs, and outputs.
   - 1-to-many: `AIFeedback` (user ratings and corrections).
7. **ComplaintDraftVersion**: Versioned formal complaint letters with changelog.
8. **KnowledgeSource**: Admin-managed legal corpus (e.g. Consumer Protection Act 2019).
   - 1-to-many: `KnowledgeChunk` (text chunks + vector embeddings).
9. **KnowledgeChunk**: Text passages with 768-dimensional embeddings for cosine similarity search.
10. **Conversation & ChatMessage**: RAG-grounded assistant threads with citation links.
11. **Notification & Reminder**: In-app notifications and scheduled background reminders.
12. **AuditLog**: Administrative and security event tracking.
