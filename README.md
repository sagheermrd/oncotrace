# OncoTrace AI

**AI-assisted Genomics Research and Evidence Platform**

OncoTrace AI is a research-focused platform for organizing genomic investigations, managing biological samples and sequencing files, validating genomic inputs, exploring variants, retrieving scientific evidence, and producing traceable research reports with AI assistance.

The initial product workflow is deliberately VCF-focused. The platform is designed as a portfolio and learning project demonstrating production-oriented full-stack engineering, reliable asynchronous processing, genomics data handling, and responsible AI integration.

> **Research-only disclaimer:** OncoTrace is not a clinically validated diagnostic system and does not provide medical advice, diagnosis, or treatment recommendations. Use synthetic or appropriately de-identified data in development and demonstrations. Do not upload real patient or regulated clinical data to this portfolio deployment.

## Product workflow

1. Create a research case.
2. Register biological samples.
3. Register a VCF input file.
4. Upload the file directly to private S3-compatible object storage using a short-lived presigned URL.
5. Verify the uploaded object's size and SHA-256 checksum.
6. Validate and process the VCF asynchronously.
7. Explore variants and versioned annotations.
8. Search curated scientific evidence.
9. Ask the AI research assistant questions and inspect its citations.
10. Generate a reviewable research report with source and processing provenance.

## Current implementation

The following capabilities have been implemented and confirmed during development:

- NestJS modular-monolith backend using TypeScript and Node.js.
- PostgreSQL persistence with Prisma 7.
- Organization, user and membership foundation.
- Research case creation, retrieval and organization-scoped listing.
- Cursor-based case pagination.
- Sample creation, listing and retrieval.
- Organization-scoped sample access and composite database relationships.
- Input-file metadata registration and retrieval.
- S3-compatible object-storage abstraction.
- Local MinIO integration with a private bucket.
- Presigned direct-upload URLs.
- Upload-session lifecycle and completion endpoint.
- Server-side object metadata, byte-size and SHA-256 checksum verification.
- Vitest unit and E2E testing foundation.
- Next.js frontend. (Foundation in place with case list integration)

The latest implementation checkpoint confirmed in development was 49 passing tests across case, sample, input-file and case-service test suites. Re-run the suite locally before relying on that result.

## Planned capabilities

- Asynchronous VCF structural validation.
- Redis/BullMQ job delivery and separate worker processes.
- Transactional outbox, idempotency, retries and failure recovery.
- Variant parsing, storage and exploration.
- Versioned annotations and provenance.
- Curated scientific evidence and document retrieval.
- AI-assisted research with controlled application tools and citation-backed answers.
- Human-reviewed research reports.
- Production authentication, authorization, observability and deployment.

## Architecture at a glance

- **Frontend:** Next.js App Router, React and TypeScript (planned).
- **Backend:** NestJS modular monolith, REST API.
- **Database:** PostgreSQL and Prisma 7.
- **Object storage:** private S3-compatible storage; MinIO locally.
- **Background jobs:** Redis and BullMQ (planned).
- **Workers:** separately bootstrapped NestJS worker process (planned).
- **AI retrieval:** PostgreSQL full-text search and pgvector initially (planned).
- **API contract:** OpenAPI/Swagger; frontend types generated from the API contract.

Microservices are intentionally not part of the initial architecture. Domain boundaries and separately running workers provide the required separation without premature distributed-system complexity.

## Repository layout

```text
oncotrace/
├── src/                 # NestJS API and domain modules
├── prisma/              # Prisma schema and migrations
├── test/                # Unit and E2E tests
├── docs/
│   ├── product/         # Vision, requirements, roadmap, user stories
│   ├── architecture/    # Architecture, domain model and data flows
│   ├── api/             # API inventory and conventions
│   ├── decisions/       # Architecture decision records
│   ├── security/
│   └── quality/
├── web/                 # Planned Next.js frontend
├── compose.yaml         # Local PostgreSQL and MinIO services
└── package.json
```

The tree describes the intended product structure. Directories marked planned may not exist yet.

## Development prerequisites

- Node.js version compatible with `package.json` and the lockfile.
- npm.
- Docker Engine / Docker Desktop.
- Git.

## Local development

First inspect the repository's current `compose.yaml`, Prisma configuration and environment-variable names. Do not copy production credentials into local files.

```bash
git clone https://github.com/sagheermrd/oncotrace.git
cd oncotrace
npm ci
```

Start local infrastructure:

```bash
docker compose up -d
```

Create a local `.env` using the variables required by the current Prisma and storage configuration. Keep `.env` untracked and never commit secrets.

Apply migrations and generate Prisma Client using the commands supported by the checked-in Prisma configuration:

```bash
npx prisma migrate dev
npx prisma generate
```

Start the API:

```bash
npm run start:dev
```

Check `package.json` for the authoritative scripts. The API uses the `/api/v1` prefix. Swagger UI is exposed at `/docs` when enabled by the application configuration.

## Testing and quality

```bash
npm test
npm run test:e2e
npm run test:cov
npm run lint
npm run build
```

Use a dedicated test database for E2E tests. Never point destructive test setup at a development or production database.

## API documentation

The API inventory is maintained in [`docs/api/endpoints.md`](docs/api/endpoints.md). The generated Swagger/OpenAPI document is the authoritative source for exact DTO schemas and response shapes.

## Product documentation

- [Product vision](docs/product/vision.md)
- [Product requirements](docs/product/requirements.md)
- [Development roadmap](docs/product/roadmap.md)
- [User stories](docs/product/user-stories.md)
- [Architecture overview](docs/architecture/overview.md)
- [Domain model](docs/architecture/domain-model.md)
- [Data flows](docs/architecture/data-flow.md)
- [AI architecture](docs/architecture/ai-architecture.md)
- [API inventory](docs/api/endpoints.md)
- [Product architecture ADR](docs/decisions/ADR-0006-product-architecture.md)

## Project status

The repository is under active development. A feature is considered complete only when its implementation, persistence, authorization, tests, documentation and acceptance criteria agree. Roadmap checkboxes must not be marked complete based only on design or code scaffolding.
