# ADR-0006: OncoTrace AI Product Architecture

- **Status:** Accepted as the target architecture; implementation is incremental.
- **Date:** 2026-12-03
- **Decision owners:** Project maintainer

## Context

OncoTrace has an established NestJS modular-monolith backend with PostgreSQL/Prisma, organization-scoped case and sample management, input-file metadata, private S3-compatible storage, presigned upload sessions and server-side upload integrity verification.

The product direction is broader than file management. It is an AI-assisted genomics research and evidence platform with a Next.js user interface, asynchronous VCF processing, variants, annotations, scientific evidence and traceable research reports.

The architecture must support these capabilities while remaining realistic for a solo developer and a portfolio project.

## Decisions

1. Keep the existing NestJS backend as a modular monolith.
2. Add a Next.js App Router frontend under `frontend`; do not move the backend into a new workspace solely for aesthetic reasons.
3. Keep PostgreSQL/Prisma as the source of truth for domain records and job lifecycle.
4. Keep genomic files in private S3-compatible object storage; use MinIO locally.
5. Introduce Redis/BullMQ for asynchronous job delivery when implementing the worker stage.
6. Run workers as separate processes that reuse the same domain/application code.
7. Use a PostgreSQL transactional outbox to bridge committed database state and queue publication.
8. Use idempotent handlers, bounded retries and bounded worker concurrency.
9. Focus the first actual processing pipeline on VCF. Other file types may be registered as metadata but are not automatically in scope for processing.
10. Start evidence retrieval with PostgreSQL full-text search and evaluate pgvector before adopting a separate vector database.
11. Keep LLM and embedding providers behind application interfaces.
12. Expose only allowlisted, schema-validated AI tools; enforce authorization in application services.
13. Require traceable citations, evaluation and human review for report finalization.
14. Do not build microservices until a demonstrated scaling, ownership or deployment need justifies them.

## Consequences

### Positive

- Preserves working backend implementation.
- Keeps deployment and local development manageable.
- Separates HTTP request handling from long-running genomic processing.
- Makes job delivery recoverable and observable.
- Enables frontend/backend contract generation from OpenAPI.
- Creates a clear foundation for responsible AI retrieval.

### Trade-offs

- A modular monolith requires discipline around module boundaries.
- API and worker processes share a codebase and release lifecycle.
- PostgreSQL outbox adds implementation and operational work.
- VCF processing still requires careful resource isolation and format-specific testing.
- AI quality depends on curated sources, evaluation data and citation validation, not only model selection.

## Security constraints

- Development authentication must never run in production.
- Tenant and case authorization must be enforced by server-side application services.
- Genomic objects remain private.
- Queue messages must not contain genomic file bytes.
- Retrieved documents are untrusted content.
- The model cannot execute arbitrary SQL or unrestricted tools.
- Product output must not be represented as diagnosis or treatment advice.

## Deferred decisions

- Production identity provider and exact browser session strategy.
- Specific VCF parser/validator implementation.
- Specific annotation source/tool.
- LLM and embedding provider selection.
- Whether a separate vector database is needed.
- Production hosting and deployment topology.
