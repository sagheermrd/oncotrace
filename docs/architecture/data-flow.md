# OncoTrace AI — Data Flows

## 1. Purpose

This document separates implemented flows from planned processing flows. A future step must not be described as currently operating.

## 2. Research-case creation — implemented

1. Client submits a case request.
2. NestJS validates the DTO.
3. Authentication/development context identifies the actor and organization.
4. Application service verifies membership and authorization.
5. Prisma persists the organization-scoped case.
6. API returns the created case.

Organization and creator values must come from trusted server-side context.

## 3. Sample registration — implemented

1. Client submits sample metadata under a case.
2. API validates the request.
3. Server resolves the current organization.
4. Samples service verifies the case belongs to that organization.
5. Sample is persisted with organization and case identifiers.
6. Composite database relationships protect referential consistency.
7. API returns the created sample.

## 4. Input-file registration — implemented

1. Client submits file metadata under a sample.
2. API verifies access to the sample and its case.
3. Backend generates the storage key.
4. Backend persists input-file metadata and initial lifecycle state.
5. API returns the public metadata representation without exposing the storage key.

## 5. Direct upload and completion — implemented

1. Client requests an upload URL for an input file.
2. API verifies authorization and file state.
3. API creates an upload session and short-lived presigned PUT URL.
4. API returns the URL and required signed headers.
5. Browser uploads directly to private MinIO/S3 storage.
6. Client calls the upload-completion endpoint.
7. API verifies upload-session ownership and state.
8. API reads authoritative object metadata from storage.
9. API verifies actual byte size and SHA-256 checksum.
10. API transactionally updates upload-session and input-file state.
11. API returns verified upload metadata.

The browser does not send genomic file bytes through the NestJS API. The API does not expose the private storage key in ordinary responses.

## 6. VCF validation — planned

1. Upload completion leaves the file in `UPLOADED`.
2. API creates a validation attempt and durable job record.
3. A transactional outbox event is committed with the database state.
4. Dispatcher publishes the event to BullMQ.
5. Worker fetches the object from private storage using server-side credentials.
6. Validator streams or processes bounded chunks.
7. Validator checks VCF header and record structure under resource limits.
8. Worker persists `VALIDATED` or `FAILED`, including validator version and safe failure metadata.
9. Client polls the validation resource or job status.

Invalid file content must be distinguished from transient infrastructure errors. A retry must not silently convert an invalid file into a valid one.

## 7. Variant processing — planned

1. Analysis request verifies that the required input file is validated.
2. API persists an analysis job and outbox event.
3. Worker retrieves the VCF and selected reference configuration.
4. Worker parses variant records.
5. Worker stores variant identity separately from sample/case observations.
6. Annotation step records source and version metadata.
7. Results become available through organization-scoped APIs.
8. Frontend displays filterable variant observations and provenance.

## 8. Evidence ingestion and retrieval — planned

1. Curated source document and metadata are registered.
2. Document is normalized and split into bounded chunks.
3. Chunks retain source, version and passage references.
4. Lexical and/or vector indexes are generated.
5. Query service applies organization and case authorization before retrieval.
6. Retrieved passages are returned with source metadata and identifiers.

## 9. AI research query — planned

1. User submits a question in a case workspace.
2. API authenticates the user and resolves organization/case access.
3. AI orchestration selects permitted application tools.
4. Retrieval service fetches only authorized case data and evidence passages.
5. Retrieved content is treated as untrusted input.
6. Model generates a structured response grounded in retrieved sources.
7. Citation references are validated and returned with the answer.
8. Model, prompt and retrieval configuration versions are recorded.
9. User can inspect the cited source passages.

The model cannot bypass authorization, execute arbitrary SQL or access unrestricted internal services.

## 10. Report generation — planned

1. User requests a report draft for a permitted case.
2. Application gathers versioned case, variant, annotation and evidence records.
3. Report generator creates a draft with citations and provenance.
4. Draft is persisted with its generation configuration.
5. Human reviewer edits and approves the report.
6. Final report version and approval event are persisted.
7. PDF export is generated from the approved version.

## 11. Reliability considerations

- PostgreSQL is the source of truth for domain and job state.
- A database transaction cannot atomically commit to object storage or Redis.
- Use an outbox for reliable queue publication.
- Make upload completion and worker handlers idempotent.
- Retry only appropriate transient failures with bounded backoff.
- Reconcile expired sessions and orphaned objects.
- Preserve validator, pipeline, reference and annotation versions.
- Never place genomic file bytes in queue messages.
- Avoid logging genomic file contents, credentials or sensitive source passages.
