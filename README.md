# OncoTrace

**Genomic Evidence and Precision Medicine Research Platform**

OncoTrace is a research-focused platform for organizing genomic investigations, managing biological samples and sequencing files, tracking analysis workflows, and exploring genomic findings with scientific evidence.

The project demonstrates production-oriented backend engineering using NestJS, TypeScript, PostgreSQL, and Prisma.

> This is a research and portfolio project. It is not a clinically validated diagnostic or treatment recommendation system.

## Key Capabilities

### Implemented

- Organization and membership management foundation.
- Research case creation and retrieval.
- Organization-scoped case listing.
- Cursor-based pagination.
- Sample registration, listing, retrieval, and tenant isolation.
- Input-file metadata registration and retrieval.
- Private MinIO object storage for local development.
- Presigned upload URLs and upload-session verification.
- SHA-256 and byte-size verification after upload.
- PostgreSQL persistence with Prisma.
- Automated unit and E2E test setup.
- Development authentication guard for local and test environments.

### In Development

- VCF-focused file validation and analysis workflow.
- Stronger input-file lifecycle handling.

### Planned

- Asynchronous analysis pipelines.
- Variant annotation.
- Scientific evidence retrieval.
- AI-assisted research workflows.
- Report generation.
- React frontend.
- Production authentication and role-based authorization.

## Stage 0 Baseline

The MVP is an organization-scoped research workflow:

1. Create a research case.
2. Register a biological sample.
3. Upload a VCF input file through private object storage.
4. Verify the file's size and SHA-256 checksum.
5. Record validation status and preparation for later analysis.

The MVP does not include clinical diagnosis or treatment recommendations, patient-care workflows, live evidence integration, AI-generated clinical conclusions, or report generation.

Development authentication is intentionally fixed to a test user and organization. Production authentication and organization authorization are planned and must replace the development guard.

## Technology Stack

| Component    | Technology      |
| ------------ | --------------- |
| Backend      | NestJS          |
| Language     | TypeScript      |
| Runtime      | Node.js         |
| Database     | PostgreSQL      |
| ORM          | Prisma 7        |
| API          | REST            |
| Validation   | class-validator |
| Testing      | Vitest          |
| HTTP testing | Supertest       |
| Frontend     | React (planned) |

## API Contract

The backend exposes a versioned REST API under `/api/v1`.

- JSON request and response bodies.
- DTO validation and explicit OpenAPI response schemas.
- Organization context derived from authenticated membership.
- Cursor-based pagination for list resources.
- Resource access restricted to the authenticated organization.
- Direct browser or CLI uploads use short-lived presigned object-storage URLs.

The REST contract convention is documented in `docs/style guide/api-conventions.md`.

## Prerequisites

- Node.js (compatible with the project configuration).
- npm.
- PostgreSQL.
- Git.

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd oncotrace
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example file:

```bash
cp .env.example .env
```

Configure the PostgreSQL connection using the environment variable expected by the current Prisma configuration.

Never commit `.env` or production secrets.

### 4. Apply database migrations

```bash
npx prisma migrate dev
```

### 5. Generate Prisma Client

```bash
npx prisma generate
```

### 6. Start the application

```bash
npm run start:dev
```

The API is available locally using the port configured by the application.

## Testing

Run unit and service tests:

```bash
npm test
```

Run E2E tests:

```bash
npm run test:e2e
```

Run coverage:

```bash
npm run test:cov
```

E2E tests must use a dedicated test database.

## API

The current API prefix is:

```text
/api/v1
```

Initial endpoints:

| Method | Endpoint              | Description            |
| ------ | --------------------- | ---------------------- |
| POST   | /api/v1/cases         | Create research case   |
| GET    | /api/v1/cases         | List research cases    |
| GET    | /api/v1/cases/:caseId | Retrieve research case |

Future endpoints will cover samples, input files, analysis jobs, variants, and evidence.

## Documentation

Project documentation is maintained under `docs/`.

- Product vision and requirements: `docs/product/`
- Architecture: `docs/architecture/`
- Technical decisions: `docs/decisions/`
- Security: `docs/security/`
- Testing strategy: `docs/quality/`
- API conventions: `docs/style guide/api-conventions.md`

## Development Principles

- Modular monolithic architecture.
- Organization-level tenant isolation.
- Database-level relationship integrity.
- DTO validation at API boundaries.
- Automated testing.
- Reproducible migrations.
- Secure handling of genomic information.
- Traceable analysis and evidence provenance.

## Project Status

See `docs/product/roadmap.md` for the current development roadmap.

## License

Choose and add an appropriate license before publishing this repository publicly.
