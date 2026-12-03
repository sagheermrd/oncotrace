# OncoTrace API — Endpoint Inventory

This inventory summarizes routes confirmed during project development. The generated Swagger/OpenAPI document and controller code are authoritative for exact DTO fields, response schemas and status codes. Verify the live document before generating frontend types.

Base prefix: `/api/v1`

## Research cases

| Method | Route | Purpose | Status |
|---|---|---|---|
| POST | `/cases` | Create research case | Implemented |
| GET | `/cases` | List organization-scoped cases with cursor pagination | Implemented |
| GET | `/cases/:caseId` | Retrieve a research case | Implemented |

## Samples

| Method | Route | Purpose | Status |
|---|---|---|---|
| POST | `/cases/:caseId/samples` | Register a sample | Implemented |
| GET | `/cases/:caseId/samples` | List samples for a case | Implemented |
| GET | `/cases/:caseId/samples/:sampleId` | Retrieve a sample | Implemented |

## Input files

| Method | Route | Purpose | Status |
|---|---|---|---|
| POST | `/cases/:caseId/samples/:sampleId/input-files` | Register input-file metadata | Implemented |
| GET | `/cases/:caseId/samples/:sampleId/input-files` | List input files for a sample | Implemented |
| GET | `/cases/:caseId/samples/:sampleId/input-files/:inputFileId` | Retrieve input-file metadata | Implemented |
| POST | `/input-files/:inputFileId/upload-url` | Create upload session and presigned URL | Implemented |
| POST | `/input-files/:inputFileId/complete` | Verify object and complete upload | Implemented |

## Planned endpoints

These are design candidates, not current routes. Final names and response schemas should be established when each module is implemented.

| Method | Candidate route | Purpose |
|---|---|---|
| GET | `/input-files/:inputFileId/validation` | Current validation status |
| GET | `/input-files/:inputFileId/validation-attempts` | Validation history |
| POST | `/input-files/:inputFileId/validate` | Request/retry validation if permitted |
| POST | `/analysis-jobs` | Submit an analysis job |
| GET | `/analysis-jobs/:jobId` | Retrieve job status |
| GET | `/cases/:caseId/variants` | List case variant observations |
| GET | `/variants/:variantId` | Retrieve variant details |
| GET | `/variants/:variantId/evidence` | List linked evidence |
| POST | `/cases/:caseId/research-queries` | Submit a case-scoped AI research query |
| POST | `/cases/:caseId/reports` | Create a report draft |

## Contract rules

- OpenAPI/Swagger is the API contract source.
- Generate frontend TypeScript types from the actual OpenAPI document.
- Do not share Prisma entities or NestJS DTO classes directly with the browser.
- Organization ownership is derived from trusted server-side identity.
- Do not accept arbitrary client-supplied organization IDs as ownership selectors.
- Keep private storage keys and credentials out of ordinary API responses.
- Use consistent error response shapes and HTTP status codes.
- Use cursor pagination for potentially large collections.
