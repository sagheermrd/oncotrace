# OncoTrace AI — Architecture Overview

## 1. Architectural goals

- Clear domain boundaries in a maintainable modular monolith.
- Organization-level tenant isolation.
- Predictable REST/OpenAPI contracts.
- Reliable relational persistence.
- Private genomic object storage.
- Asynchronous execution for long-running work.
- Reproducible genomics processing and evidence provenance.
- Controlled, evaluated AI assistance.
- Automated testing and operational observability.

## 2. Architecture decisions

| Concern                 | Decision                                         | Status      |
| ----------------------- | ------------------------------------------------ | ----------- |
| Backend application     | NestJS modular monolith                          | Implemented |
| Language/runtime        | TypeScript / Node.js                             | Implemented |
| API                     | REST, `/api/v1`                                  | Implemented |
| API documentation       | Swagger/OpenAPI                                  | Implemented |
| Database                | PostgreSQL                                       | Implemented |
| ORM/migrations          | Prisma 7                                         | Implemented |
| Request validation      | class-validator / class-transformer              | Implemented |
| Tests                   | Vitest and Supertest                             | Implemented |
| Object storage          | S3-compatible private storage                    | Implemented |
| Local object storage    | MinIO                                            | Implemented |
| Frontend                | Next.js App Router                               | Planned     |
| Server-state management | TanStack Query                                   | Planned     |
| Queue                   | Redis + BullMQ                                   | Proposed    |
| Worker runtime          | Separate worker bootstrap sharing domain modules | Planned     |
| Job consistency         | PostgreSQL transactional outbox                  | Planned     |
| Vector retrieval        | PostgreSQL + pgvector initially                  | Proposed    |
| LLM integration         | Provider-agnostic adapter and controlled tools   | Planned     |

Do not introduce microservices at this stage. The API and workers may run as separate processes while sharing one codebase and domain modules.

## 3. High-level architecture

```mermaid
flowchart TB
    Browser[Next.js browser application]
    API[NestJS REST API]
    Auth[Identity and authorization boundary]
    Domain[Domain modules]
    DB[(PostgreSQL)]
    Storage[(Private S3 / MinIO)]
    Outbox[Transactional outbox]
    Redis[(Redis / BullMQ)]
    Worker[Separate worker process]
    AI[AI orchestration and retrieval]
    LLM[LLM and embedding provider]

    Browser --> API
    API --> Auth
    Auth --> Domain
    Domain --> DB
    Domain --> Storage
    Domain --> Outbox
    Outbox --> Redis
    Redis --> Worker
    Worker --> DB
    Worker --> Storage
    AI --> DB
    AI --> LLM
    API --> AI
```

Solid components in the diagram represent current or selected architecture; Redis/BullMQ, workers, Next.js and AI integration are planned until implemented.

## 4. Backend module boundaries

Existing modules include authentication/development context, Prisma, cases, samples, input files and storage.

Target domain modules:

- `organizations` and `memberships`: tenant and membership concepts.
- `cases`: research-case lifecycle.
- `samples`: sample registration and access.
- `input-files`: metadata and upload lifecycle.
- `storage`: provider abstraction and object operations.
- `validation`: validation attempts, validators and results.
- `analysis-jobs`: durable processing jobs and orchestration.
- `variants`: variant identity and case/sample observations.
- `annotations`: versioned annotation results.
- `evidence`: curated evidence and source links.
- `documents`: source document ingestion and chunks.
- `ai`: provider adapters, retrieval, tools, assistant orchestration and evaluation.
- `reports`: draft/final report lifecycle.
- `audit`: security- and workflow-relevant events.
- `outbox`: reliable dispatch of committed domain events.

The target module list is a design direction, not a claim that those folders currently exist.

Modules should communicate through explicit application interfaces. Avoid direct cross-module database access where it would create hidden coupling. Shared infrastructure should not become a dumping ground for domain logic.

## 5. Worker architecture

The HTTP API should not perform long-running VCF parsing or analysis inline.

The API validates authorization and request parameters, persists a job and an outbox event in one database transaction. An outbox dispatcher publishes the event to BullMQ. A separate worker fetches the relevant object from private storage, processes it and persists results.

Queue messages should contain identifiers such as `organizationId`, `inputFileId`, `jobId` and `attemptId`, not file bytes or raw genomic content.

Handlers must be idempotent because queue delivery may be repeated. Concurrency, timeouts, file-size limits and retries must be bounded.

## 6. Data ownership and tenant isolation

Organization-owned records carry an organization relationship. Organization context must be derived from verified server-side identity and membership, not trusted from arbitrary client-supplied organization IDs.

Authorization checks and database constraints are complementary:

- Application checks decide whether the current actor may perform an operation.
- Composite foreign keys and unique constraints prevent inconsistent relationships.
- Background workers must verify that the persisted job and referenced records belong together.
- AI retrieval and tools must enforce the same organization/case boundaries.

The current development authentication guard is only for local development and tests. It must not be enabled in production. Production authentication must validate an external identity/session and resolve organization membership server-side.

## 7. API conventions

- Prefix: `/api/v1`.
- JSON request and response bodies.
- Resource-oriented REST endpoints.
- DTO-based request validation.
- Consistent HTTP status codes and error shapes.
- Cursor-based pagination for collections where appropriate.
- OpenAPI/Swagger as the API contract source.
- Frontend types generated from OpenAPI; do not share Prisma entities or NestJS DTO classes directly with the browser.
- Do not accept organization IDs as arbitrary ownership selectors.

## 8. Frontend architecture

The planned frontend uses Next.js App Router, React and TypeScript.

Feature-oriented organization is preferred:

- `features/cases`
- `features/samples`
- `features/input-files`
- `features/variants`
- `features/evidence`
- `features/ai-research`
- `features/reports`

Use TanStack Query for server state, React Hook Form and Zod for forms, and generated API types. Keep authentication/session design explicit; do not place long-lived secrets in browser storage.

## 9. AI architecture boundary

The AI layer is an application capability, not a direct database interface.

- The model receives only context selected by authorized application services.
- Tool calls are allowlisted and schema-validated.
- Retrieval filters by organization and permitted case scope.
- Retrieved documents are untrusted content.
- Answers include source references and distinguish evidence from synthesis.
- Model, prompt, embedding and retrieval versions are recorded.
- Evaluation covers citation support, relevance, abstention and cross-tenant isolation.

The assistant must not execute arbitrary SQL or make clinical decisions.

## 10. Reliability and consistency

PostgreSQL is the source of truth for domain state and job lifecycle. Redis is a delivery/execution mechanism, not the authoritative record.

PostgreSQL transactions cannot atomically commit object-storage operations or Redis queue publication. Use explicit state transitions, idempotent operations, an outbox for queue dispatch and reconciliation/cleanup processes for external side effects.

## 11. Security and data handling

- Keep genomic objects private.
- Use short-lived presigned URLs.
- Never log raw genomic contents or secrets.
- Apply upload size, type, checksum and decompression limits.
- Keep development credentials out of version control.
- Use synthetic data for public demos.
- Audit important access and workflow operations.
