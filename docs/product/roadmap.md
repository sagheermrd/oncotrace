# OncoTrace AI — Product Roadmap

This roadmap is the product-level source of truth. A checkbox is complete only when its acceptance criteria are implemented, tested and documented. Existing implementation status below reflects the latest development history confirmed by the maintainer; re-run tests locally before release.

## Stage 0 — Product and repository baseline

**Outcome:** Product scope, current implementation, architecture and repository documentation agree.

- [x] Define product direction and primary user.
- [x] Define research-only scope and clinical non-goals.
- [x] Define VCF-first MVP workflow.
- [x] Select modular-monolith architecture.
- [x] Document current NestJS, PostgreSQL, Prisma and private object-storage baseline.
- [x] Define API-first REST/OpenAPI contract approach.
- [x] Define development-authentication versus production-authentication boundary.
- [ ] Reconcile all repository documentation with the latest committed code.
- [ ] Verify local environment template and setup instructions.
- [ ] Verify clean build, lint, migrations and test baseline.
- [ ] Review and commit the Stage 0 documentation changes.
- [ ] Decide repository licensing terms.

**Exit criteria:** A new contributor can understand the product, identify implemented versus planned capabilities, run the documented development setup, and locate the API and architecture contracts.

Production identity-provider selection and implementation are not Stage 0 deliverables; the security boundary must be documented now, while production authentication is delivered in a later release stage.

## Stage 1 — Next.js frontend foundation

**Outcome:** A maintainable frontend shell integrated with the backend API contract.

- [ ] Create `web/` using Next.js App Router, React and TypeScript.
- [ ] Configure linting, formatting, environment variables and build.
- [ ] Establish design tokens and reusable UI primitives.
- [ ] Build responsive workspace layout and navigation.
- [ ] Add dashboard, case-list and case-detail route shells.
- [ ] Generate TypeScript API types from the backend OpenAPI document.
- [ ] Configure typed API access and TanStack Query.
- [ ] Standardize loading, empty, validation and error states.
- [ ] Decide and document the browser authentication/session design before implementing production login.

**Exit criteria:** Frontend builds independently, navigation works, generated API types are reproducible, and the UI has consistent responsive and error states.

## Stage 2 — Frontend research workflow

**Outcome:** A user can operate the currently implemented case, sample and file-upload workflow through the browser.

- [ ] Dashboard with recent cases and activity.
- [ ] Case list, create form, details and pagination.
- [ ] Sample registration, list and detail screens.
- [ ] Input-file metadata registration.
- [ ] Direct presigned upload with progress reporting.
- [ ] Upload completion call and verified status display.
- [ ] Expired URL and retryable failure handling.
- [ ] Variant explorer interface shell using clearly labelled fixture data until real variant APIs exist.
- [ ] End-to-end browser test for case → sample → file upload.

**Exit criteria:** The browser completes the implemented upload journey against the real API and private local object storage. The UI does not represent fixture variants as real backend results.

## Stage 3 — File-validation domain and backend hardening

**Outcome:** Validation attempts have explicit lifecycle, history and failure semantics.

- [ ] Review current Prisma schema, input-file service and upload-session transitions.
- [ ] Design a `FileValidationAttempt` (or equivalent) history model.
- [ ] Define validation status and error categories.
- [ ] Separate invalid-file failures from transient infrastructure failures.
- [ ] Define retry eligibility and manual revalidation rules.
- [ ] Add validation status and attempt-history API contracts.
- [ ] Review tenant-scoped unique constraints and composite relationships.
- [ ] Review transaction boundaries and concurrent completion behavior.
- [ ] Review pagination and important indexes with realistic query plans.
- [ ] Expand unit and E2E tests.
- [ ] Verify that errors and logs never expose genomic contents or credentials.

**Exit criteria:** Validation lifecycle is modeled and tested; retry decisions are explicit; tenant isolation and database integrity remain enforced.

## Stage 4 — FlowForge: asynchronous processing foundation

**Outcome:** Durable, observable background jobs can run independently from HTTP requests.

- [ ] Add Redis to local infrastructure with pinned image/version.
- [ ] Add BullMQ and queue configuration.
- [ ] Add a separate worker bootstrap using shared application/domain modules.
- [ ] Define persistent job records and lifecycle states.
- [ ] Implement transactional outbox and dispatcher.
- [ ] Ensure queue payloads contain identifiers, not genomic file bytes.
- [ ] Implement idempotent handlers.
- [ ] Configure bounded concurrency, timeouts and retry/backoff policies.
- [ ] Handle duplicate delivery, worker restarts and exhausted retries.
- [ ] Add structured logs, correlation IDs and job metrics.
- [ ] Add integration tests for dispatch, retry and recovery.

**Exit criteria:** A persisted job is eventually dispatched and processed; duplicate delivery is safe; worker restart does not lose the database record; failures are observable.

## Stage 5 — VCF processing, variants and annotations

**Outcome:** A validated VCF can produce structured, traceable variant observations.

- [ ] Implement streaming VCF structural validation.
- [ ] Support the explicitly selected VCF compression profile.
- [ ] Validate headers, required columns, record structure and coordinate fields.
- [ ] Apply file-size, decompression, CPU and time limits.
- [ ] Store validator version and validation result.
- [ ] Define reference-genome identifiers and compatibility rules.
- [ ] Separate variant identity from sample/case-specific variant observations.
- [ ] Define versioned annotation contracts and source provenance.
- [ ] Persist variant observations and annotations.
- [ ] Add filtering and paginated variant APIs.
- [ ] Integrate the real variant explorer frontend.
- [ ] Use synthetic fixtures for automated tests and demos.

**Exit criteria:** A valid synthetic VCF is validated and processed reproducibly; invalid inputs fail safely; each observation can be traced to its source file, reference and processing/annotation versions.

## Stage 6 — Evidence intelligence and OncoTrace AI

**Outcome:** Researchers can search approved evidence and ask scoped questions with inspectable citations.

### Evidence foundation

- [ ] Define evidence source, publication/document and evidence-record models.
- [ ] Store source metadata, version and provenance.
- [ ] Implement curated document ingestion.
- [ ] Implement lexical/full-text search.
- [ ] Evaluate PostgreSQL pgvector for semantic retrieval.
- [ ] Store document chunks with source and passage references.
- [ ] Enforce tenant and case authorization on every retrieval.

### AI foundation

- [ ] Define provider-agnostic LLM and embedding interfaces.
- [ ] Add model, prompt and retrieval configuration version tracking.
- [ ] Define allowlisted tools with strict input/output schemas.
- [ ] Implement case summary, variant lookup and evidence search tools.
- [ ] Implement retrieval-augmented generation.
- [ ] Return citations that can be opened and inspected.
- [ ] Stream assistant responses in the frontend.
- [ ] Add abstention when sources are insufficient.
- [ ] Protect against prompt injection in retrieved documents.
- [ ] Prohibit arbitrary SQL and unrestricted internal tool invocation.
- [ ] Build synthetic evaluation datasets.
- [ ] Evaluate retrieval relevance, citation support, unsupported claims and tenant isolation.
- [ ] Record model/provider usage, latency and errors without logging sensitive content.

**Exit criteria:** Assistant answers are scoped to authorized data, citations resolve to source passages, evaluation tests are repeatable, and unsupported or unsafe questions receive appropriately qualified responses.

## Stage 7 — Reports, auditability and production release

**Outcome:** A complete, reviewable research workflow suitable for a public portfolio demonstration.

- [ ] Generate report drafts from case, variant and evidence records.
- [ ] Include source citations and processing/annotation versions.
- [ ] Require human review before finalization.
- [ ] Preserve report versions and approval history.
- [ ] Generate PDF export.
- [ ] Add audit events for important user and system actions.
- [ ] Select and implement production identity provider/session strategy.
- [ ] Enforce production role and tenant authorization.
- [ ] Implement authorized short-lived file downloads if required.
- [ ] Implement expired upload-session cleanup and orphan detection.
- [ ] Add structured application and worker observability.
- [ ] Add CI for lint, type-check, build, unit, integration and E2E tests.
- [ ] Document deployment, secrets, migrations and rollback.
- [ ] Document backup and restore procedures.
- [ ] Perform dependency, application and storage security review.
- [ ] Prepare synthetic demo dataset and end-to-end product walkthrough.

**Exit criteria:** The complete synthetic-data workflow is reproducible, observable, access-controlled and demonstrable. AI output remains a reviewable research aid, not a clinical conclusion.

## Explicitly deferred

- Full FASTQ alignment and variant calling.
- Full-scale multi-omics workflows.
- Microservices.
- Dedicated vector database before pgvector limitations are demonstrated.
- Autonomous agent behavior beyond allowlisted application tools.
- Clinical diagnosis, treatment recommendations or clinical deployment claims.
