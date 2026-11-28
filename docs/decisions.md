# Architecture Decisions & Engineering Record (ADR)

## ADR-001: Modular Monolith Architecture
- **Context**: ResolveAI requires clean separation of concerns without the operational complexity, network latency, and distributed transaction challenges of microservices.
- **Decision**: Adopt a modular monolith consisting of an Express.js API, a BullMQ background worker, and a React SPA, sharing a central database and typed domain schemas in `packages/shared`.
- **Consequences**: Easy local development, unified transactions, atomic migrations, and clear boundaries between domain modules.

## ADR-002: PostgreSQL with pgvector for Relational & Semantic Data
- **Context**: The platform needs relational consistency for users, complaints, documents, and audit logs, alongside semantic vector search for verified legal knowledge chunks.
- **Decision**: Use PostgreSQL with the `pgvector` extension instead of introducing a separate vector database (e.g., Pinecone/Milvus).
- **Consequences**: Single source of truth, simplified backup/restore, relational joins between chunks and source documents, transactional consistency.

## ADR-003: Asynchronous Heavy Processing via Redis & BullMQ
- **Context**: Document parsing, OCR, vector embedding generation, and LLM structured synthesis may take multiple seconds and must never block API requests.
- **Decision**: Offload file extraction, embedding calculation, and notification workflows to BullMQ queues processed by a dedicated worker process.
- **Consequences**: High API responsiveness, automatic retry with exponential backoff, dead-letter queue inspection for administrators.

## ADR-004: Strict Zod Validation & Gemini Structured Outputs
- **Context**: LLM outputs must be deterministic and guaranteed to conform to application domain models before persistence.
- **Decision**: Every prompt sent to Gemini specifies JSON schema expectations and the raw response is strictly validated against Zod schemas before being used.
- **Consequences**: Prevents hallucinated data types, ensures missing fields are detected immediately, guarantees frontend type safety.

## ADR-005: Grounded RAG with Strict Citation Attribution
- **Context**: Legal advice or legal representation claims are prohibited. AI answers must be grounded in verified Indian statutes and regulatory guidelines.
- **Decision**: Knowledge base is restricted to verified sources (Department of Consumer Affairs, Consumer Protection Act 2019). The RAG assistant refuses to fabricate answers when similarity scores fall below threshold.
- **Consequences**: Eliminates fabricated citations, preserves legal accuracy, and builds consumer trust.
