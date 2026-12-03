# OncoTrace AI — Product Requirements

## 1. Purpose and status semantics

This document defines product requirements. A status is not inferred from a roadmap intention.

- **Implemented:** available in the repository and supported by tests.
- **Partially implemented:** some behavior exists, but acceptance criteria or security coverage remain incomplete.
- **Schema implemented:** persistence structure exists; full application behavior may not.
- **Planned:** not implemented.
- **Deferred:** intentionally excluded from the current product scope.

Priorities:

- **P0:** necessary for the first end-to-end MVP.
- **P1:** necessary for a useful research platform.
- **P2:** AI differentiation and advanced research capability.
- **P3:** future enhancement.

## 2. Product scope

OncoTrace AI is a research-only genomics platform. It is not a clinically validated diagnostic or treatment recommendation system. Development and demonstration environments should use synthetic or appropriately de-identified data.

The first processing workflow is VCF-focused. Metadata support for additional file types does not imply that their processing pipelines are implemented.

## 3. MVP workflow

1. User is authenticated and belongs to an organization.
2. User creates a research case.
3. User registers a sample.
4. User registers a VCF input file.
5. API issues a short-lived upload authorization for private object storage.
6. Browser uploads directly to storage.
7. API verifies object existence, size and SHA-256 checksum.
8. File and upload-session lifecycle is persisted.
9. Future validation worker validates VCF structure.

The confirmed implementation currently reaches step 8. VCF parsing and asynchronous validation remain planned.

## 4. Functional requirements

### 4.1 Identity, organization and authorization

| ID | Requirement | Priority | Status |
|---|---|---:|---|
| FR-AUTH-01 | Identify the current user through trusted server-side context | P0 | Partially implemented |
| FR-AUTH-02 | Associate users with organizations through memberships | P0 | Implemented |
| FR-AUTH-03 | Support OWNER, ADMIN, ANALYST and VIEWER membership roles | P0 | Schema/foundation implemented |
| FR-AUTH-04 | Enforce organization-scoped access to all organization-owned records | P0 | Partially implemented; continue coverage |
| FR-AUTH-05 | Support production identity provider and secure session/token validation | P0 | Planned |
| FR-AUTH-06 | Enforce role-specific write and administrative policies | P0 | Planned/partial; verify per operation |

### 4.2 Research cases

| ID | Requirement | Priority | Status |
|---|---|---:|---|
| FR-CASE-01 | Create a research case | P0 | Implemented |
| FR-CASE-02 | List cases for current organization | P0 | Implemented |
| FR-CASE-03 | Retrieve a case by ID | P0 | Implemented |
| FR-CASE-04 | Store case description and external reference | P0 | Implemented |
| FR-CASE-05 | Support cursor-based pagination | P0 | Implemented |
| FR-CASE-06 | Archive a research case | P1 | Planned |

### 4.3 Samples

| ID | Requirement | Priority | Status |
|---|---|---:|---|
| FR-SAMPLE-01 | Register a sample within a research case | P0 | Implemented |
| FR-SAMPLE-02 | Enforce organization/case relationship integrity | P0 | Implemented |
| FR-SAMPLE-03 | Prevent duplicate external sample IDs within a case | P0 | Implemented |
| FR-SAMPLE-04 | List samples for a case with deterministic pagination | P0 | Implemented |
| FR-SAMPLE-05 | Retrieve a sample by ID within organization scope | P0 | Implemented |
| FR-SAMPLE-06 | Maintain sample lifecycle status | P1 | Schema implemented; workflow may be limited |

### 4.4 Input files and storage

| ID | Requirement | Priority | Status |
|---|---|---:|---|
| FR-FILE-01 | Register input-file metadata against a sample | P0 | Implemented |
| FR-FILE-02 | Keep storage keys private from ordinary API responses | P0 | Implemented |
| FR-FILE-03 | Generate short-lived presigned upload authorization | P0 | Implemented |
| FR-FILE-04 | Upload directly to private S3-compatible storage | P0 | Implemented |
| FR-FILE-05 | Track upload-session lifecycle | P0 | Implemented |
| FR-FILE-06 | Verify object existence, actual byte size and SHA-256 | P0 | Implemented |
| FR-FILE-07 | Make upload completion safe under repeated requests | P0 | Implemented; retain regression tests |
| FR-FILE-08 | Validate VCF format and structure | P0 | Planned |
| FR-FILE-09 | Preserve validation attempt history and validator version | P0 | Planned |
| FR-FILE-10 | Clean up expired/incomplete uploads and orphaned objects | P1 | Planned |
| FR-FILE-11 | Authorize short-lived downloads where product workflow requires them | P1 | Planned |

### 4.5 Asynchronous processing

| ID | Requirement | Priority | Status |
|---|---|---:|---|
| FR-JOB-01 | Persist analysis and validation job lifecycle | P0 | Planned |
| FR-JOB-02 | Dispatch jobs through Redis/BullMQ | P0 | Planned |
| FR-JOB-03 | Execute jobs in separate worker processes | P0 | Planned |
| FR-JOB-04 | Use transactional outbox for reliable dispatch | P0 | Planned |
| FR-JOB-05 | Make job handlers idempotent | P0 | Planned |
| FR-JOB-06 | Retry transient failures with bounded backoff | P0 | Planned |
| FR-JOB-07 | Expose job status and failure category | P0 | Planned |
| FR-JOB-08 | Preserve pipeline and reference-data versions | P1 | Planned |

### 4.6 Variants and annotations

| ID | Requirement | Priority | Status |
|---|---|---:|---|
| FR-VAR-01 | Parse validated VCF into structured variant observations | P1 | Planned |
| FR-VAR-02 | Separate variant identity from sample/case observation | P1 | Planned |
| FR-VAR-03 | Associate variants with reference genome identifiers | P1 | Planned |
| FR-VAR-04 | Store versioned annotations and source provenance | P1 | Planned |
| FR-VAR-05 | Filter and paginate variant observations | P1 | Planned |

### 4.7 Scientific evidence and AI

| ID | Requirement | Priority | Status |
|---|---|---:|---|
| FR-EVID-01 | Store curated evidence sources and source metadata | P1 | Planned |
| FR-EVID-02 | Link evidence to variants and relevant passages | P1 | Planned |
| FR-EVID-03 | Search evidence using lexical retrieval | P1 | Planned |
| FR-EVID-04 | Support semantic retrieval using embeddings | P2 | Planned |
| FR-AI-01 | Provide provider-agnostic LLM integration | P2 | Planned |
| FR-AI-02 | Expose only allowlisted, schema-validated application tools | P2 | Planned |
| FR-AI-03 | Enforce tenant and case authorization during retrieval and tool execution | P0 for AI release | Planned |
| FR-AI-04 | Return inspectable citations for evidence-backed answers | P2 | Planned |
| FR-AI-05 | Abstain or qualify answers when evidence is insufficient | P2 | Planned |
| FR-AI-06 | Defend against prompt injection in retrieved content | P0 for AI release | Planned |
| FR-AI-07 | Evaluate retrieval, citations, unsupported claims and access isolation | P0 for AI release | Planned |
| FR-AI-08 | Record model, prompt and retrieval configuration versions | P2 | Planned |

### 4.8 Frontend and reports

| ID | Requirement | Priority | Status |
|---|---|---:|---|
| FR-UI-01 | Provide Next.js responsive workspace | P0 | Planned |
| FR-UI-02 | Support case and sample workflows | P0 | Planned |
| FR-UI-03 | Support upload progress and file status | P0 | Planned |
| FR-UI-04 | Provide variant and evidence exploration | P1 | Planned |
| FR-UI-05 | Provide case-scoped AI research interface | P2 | Planned |
| FR-REPORT-01 | Generate report drafts with traceable sources | P1 | Planned |
| FR-REPORT-02 | Require human review before finalization | P1 | Planned |
| FR-REPORT-03 | Preserve report versions and approval history | P1 | Planned |
| FR-REPORT-04 | Export reports as PDF | P1 | Planned |

## 5. Non-functional requirements

### Security and privacy
- Tenant isolation must be enforced in application queries and database relationships.
- Organization IDs must be derived from trusted server-side context, not accepted as arbitrary ownership selectors.
- Genomic objects must remain private.
- Presigned URLs must be short-lived and scoped to the intended operation.
- Secrets must not be committed or logged.
- Genomic file contents and sensitive sequence data must not be written to ordinary logs, traces or queue payloads.
- Development authentication must never be enabled in production.
- AI retrieval and tools must enforce the same authorization boundaries as ordinary APIs.

### Reliability
- Database state is the source of truth for jobs and workflow status.
- External storage operations must account for the lack of a distributed transaction with PostgreSQL.
- Job handlers must tolerate duplicate delivery.
- Retries must be bounded and distinguish transient infrastructure errors from invalid input.
- Upload and processing operations must be observable and recoverable.

### Performance and resource safety
- Large genomic files must be processed as streams or bounded chunks, not loaded entirely into memory.
- Workers must enforce concurrency, time, file-size and decompression limits.
- API list endpoints must use bounded pagination and appropriate indexes.
- AI retrieval must be scoped and bounded by token/context limits.

### Maintainability and reproducibility
- Domain modules must have clear responsibilities.
- API contracts must be documented through OpenAPI.
- Database migrations must be reproducible.
- Pipeline, validator, reference-data, annotation and AI configuration versions must be recorded where relevant.
- Unit, integration and E2E tests must cover critical workflows.

## 6. Explicit non-goals

- Clinical diagnosis or treatment recommendations.
- Autonomous clinical decision-making.
- Claims of regulatory or clinical validation.
- Full FASTQ alignment and variant calling in the first MVP.
- Microservices before justified by scale or team boundaries.
- Arbitrary model-generated SQL or unrestricted agent tool access.
- Real patient data in public portfolio demonstrations.
