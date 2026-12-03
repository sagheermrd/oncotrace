# OncoTrace AI — User Stories

Story status reflects the latest implementation confirmed during development. Planned stories must not be represented as implemented in the UI or README.

## 1. Primary user

The primary user is a bioinformatics analyst organizing a research investigation. The product is research-only and does not provide diagnosis or treatment recommendations.

## 2. Case management

### US-CASE-01 — Create a research case

As a bioinformatics analyst, I want to create a research case so that I can organize a genomics investigation.

Acceptance criteria:
- An authorized user can create a case within their organization.
- A case has a valid name.
- Optional description and external reference are accepted.
- Organization and creator are derived from trusted server-side context.
- Successful creation returns HTTP 201.
- Invalid requests return HTTP 400.
- A user cannot create a case for another organization.

Status: Implemented.

### US-CASE-02 — List research cases

As a bioinformatics analyst, I want to list research cases so that I can find and manage investigations.

Acceptance criteria:
- Only cases belonging to the current organization are returned.
- Results support cursor-based pagination.
- Page size is validated.
- Ordering is deterministic.
- Invalid cursors are rejected.

Status: Implemented.

### US-CASE-03 — Retrieve a research case

As a bioinformatics analyst, I want to retrieve a case so that I can inspect its details.

Acceptance criteria:
- A case in the current organization can be retrieved.
- A case belonging to another organization is not disclosed.
- A nonexistent case returns HTTP 404.

Status: Implemented.

## 3. Sample management

### US-SAMPLE-01 — Register a sample

As a bioinformatics analyst, I want to register a biological sample in a case so that sequencing data can be associated with the correct sample.

Acceptance criteria:
- The case belongs to the current organization.
- The sample has an external identifier and sample type.
- Organization context is derived server-side.
- Duplicate external IDs within the same case are rejected.
- Database relationships prevent inconsistent cross-organization references.
- Successful creation returns HTTP 201.

Status: Implemented.

### US-SAMPLE-02 — List samples

As a bioinformatics analyst, I want to list samples in a case so that I can review available material.

Acceptance criteria:
- The case belongs to the current organization.
- Only samples for that case are returned.
- Results are paginated and deterministically ordered.
- Another organization's samples are never returned.

Status: Implemented.

### US-SAMPLE-03 — Retrieve a sample

As a bioinformatics analyst, I want to retrieve a sample so that I can inspect its metadata and associated files.

Acceptance criteria:
- The sample belongs to the current organization and requested case.
- An inaccessible or nonexistent sample is not disclosed.
- Storage credentials and internal secrets are not returned.

Status: Implemented.

## 4. Input-file registration and upload

### US-FILE-01 — Register input-file metadata

As a bioinformatics analyst, I want to register a genomic input file against a sample so that the platform can track the file before upload.

Acceptance criteria:
- The sample belongs to the current organization and case.
- File name, declared type and expected metadata are validated.
- The storage key is generated server-side.
- The response does not expose the private storage key.
- BigInt values are serialized safely for JSON.

Status: Implemented.

### US-FILE-02 — Obtain a direct-upload URL

As a bioinformatics analyst, I want a short-lived upload URL so that my browser can upload a file without sending the file bytes through the API server.

Acceptance criteria:
- The caller is authorized for the input file.
- The API creates an upload session.
- The URL is short-lived.
- Required content-type/checksum headers are returned.
- The storage bucket remains private.
- The storage key is not exposed as a general API field.

Status: Implemented.

### US-FILE-03 — Complete and verify an upload

As a bioinformatics analyst, I want the API to verify an uploaded object so that the platform can trust its recorded size and checksum.

Acceptance criteria:
- The uploaded object exists in private storage.
- Actual size matches the expected size when provided.
- Actual SHA-256 matches the expected checksum when provided.
- Upload-session and input-file states transition consistently.
- Repeated completion requests are handled safely.
- The response exposes verified metadata but not storage credentials.

Status: Implemented.

### US-FILE-04 — Validate a VCF file

As a bioinformatics analyst, I want an uploaded VCF to be structurally validated so that malformed input is not passed to downstream processing.

Acceptance criteria:
- Validation runs asynchronously.
- The validator streams or processes bounded chunks.
- Header and record structure are checked.
- Resource limits are enforced.
- The result records validator version and timestamps.
- Invalid-file and transient-infrastructure failures are distinguishable.
- Genomic contents are not exposed in logs or error responses.

Status: Planned.

## 5. Asynchronous processing

### US-JOB-01 — Track a processing job

As a bioinformatics analyst, I want to see the status of a validation or analysis job so that I understand whether processing is queued, running, completed or failed.

Acceptance criteria:
- Job state is persisted in PostgreSQL.
- Queue messages contain identifiers rather than genomic file contents.
- Duplicate delivery is safe.
- Retry behavior is bounded and documented.
- Failure categories are visible without exposing sensitive data.

Status: Planned.

## 6. Variant and evidence exploration

### US-VARIANT-01 — Explore variant observations

As a bioinformatics analyst, I want to inspect variants associated with a sample or case so that I can investigate the processed findings.

Acceptance criteria:
- Variant observations link to their source file and sample.
- Reference genome and coordinate conventions are explicit.
- Results support filtering and pagination.
- Processing and annotation provenance is visible.

Status: Planned.

### US-EVIDENCE-01 — Inspect scientific evidence

As a bioinformatics analyst, I want to inspect evidence associated with a variant so that I can understand the source supporting a research finding.

Acceptance criteria:
- Evidence has source metadata.
- Evidence links to a variant or research finding.
- Source passages can be inspected.
- Source versions and retrieval timestamps are preserved.

Status: Planned.

## 7. AI research assistance

### US-AI-01 — Ask a case-scoped research question

As a bioinformatics analyst, I want to ask a natural-language question about a permitted case so that I can locate relevant information more efficiently.

Acceptance criteria:
- Retrieval is restricted to data the user may access.
- The assistant uses allowlisted tools with validated schemas.
- Answers distinguish source facts from generated synthesis.
- Citations resolve to inspectable source passages.
- Insufficient evidence results in a qualified answer or abstention.
- Retrieved content is treated as untrusted and cannot override system authorization.
- The assistant does not provide diagnosis or treatment recommendations.

Status: Planned.

### US-AI-02 — Inspect the sources behind an answer

As a bioinformatics analyst, I want to inspect the citations behind an AI answer so that I can verify the supporting evidence.

Acceptance criteria:
- Each citation identifies its source.
- Relevant passages can be opened.
- Source/version metadata is preserved.
- Unsupported citations are detected by evaluation tests.

Status: Planned.

## 8. Reporting

### US-REPORT-01 — Generate a research report draft

As a bioinformatics analyst, I want to generate a report draft so that I can summarize case findings and evidence.

Acceptance criteria:
- The draft links to case, variant, annotation and evidence records.
- Citations are preserved.
- Pipeline and source versions are included.
- AI-generated text is clearly marked as draft content.
- A human must review and approve before finalization.
- Report versions and approval history are retained.

Status: Planned.
