# OncoTrace AI — Domain Model

## 1. Purpose

This document describes current core entities and the planned domains needed for the research and AI workflow. Planned entities are conceptual until implemented in Prisma migrations.

## 2. Current core entities

### Organization

Tenant boundary for users and research data.

### User

Application user identity.

### Membership

Connects a user to an organization and carries a role. Current role values include OWNER, ADMIN, ANALYST and VIEWER.

### ResearchCase

A research investigation owned by one organization, with name, optional description/reference, status and creator metadata.

### Sample

A biological sample associated with one research case. It is organization-scoped and has an external identifier, sample type and status.

### InputFile

Metadata for a genomic or analysis input file associated with a sample. It records declared file type, name, private storage key, expected and actual size/checksum where available, verification timestamp and lifecycle status.

File contents are stored in private object storage, not PostgreSQL.

### UploadSession

Tracks an upload authorization/session, its lifecycle, expiry and completion metadata. It references the associated input file within the same organization.

## 3. Planned validation and processing entities

### FileValidationAttempt

Preserves each validation attempt rather than overwriting history. Expected concepts:

- input file and organization references;
- validation type and validator version;
- status;
- start and completion timestamps;
- structured result metadata;
- safe failure category/code/message.

### AnalysisJob

Persistent record of a requested validation or analysis operation, including type, status, idempotency identity, attempts, timestamps and safe error metadata.

### OutboxEvent

Stores an event in the same PostgreSQL transaction as the domain state that requires asynchronous delivery. A dispatcher publishes pending events to the queue and marks delivery state.

## 4. Planned genomics entities

### ReferenceGenome

Identifies a reference assembly/build and relevant version metadata.

### Variant

Represents normalized variant identity independently of an individual sample observation. The identity strategy must specify assembly, chromosome/contig, position, reference and alternate alleles, and normalization rules.

### VariantObservation

Represents a variant observed in a particular sample/case and links back to the source input file and processing run. Genotype and other call-level attributes belong here or in a related call entity, not on globally shared variant identity.

### Annotation

Stores a versioned annotation result with source, tool/version and relevant transcript/gene/consequence fields.

## 5. Planned evidence and AI entities

### EvidenceSource

Identifies a publication, curated database entry or other approved source, including stable identifiers, source metadata, publication/version date and retrieval metadata.

### EvidenceRecord

A structured evidence statement associated with a variant or research finding and linked to its source.

### Document and DocumentChunk

Represent ingested source documents and bounded passages. Chunks retain stable source and passage references for citation and retrieval.

### AIInteraction / AIAnswer

Optional persisted interaction records should retain user/organization/case scope, model and prompt configuration versions, retrieval references, tool-call metadata and safe operational metrics. Avoid storing unnecessary sensitive content.

## 6. Planned reporting and audit entities

### ResearchReport

A report draft or final version linked to a case, with version, status, content reference and provenance.

### ReportApproval

Records reviewer, decision, timestamp and report version.

### AuditEvent

Records security- and workflow-relevant actions, actor, organization, target, timestamp and safe metadata.

## 7. Relationship principles

- Organization owns research cases.
- Organization and case own samples.
- Organization and sample own input-file metadata.
- InputFile has upload sessions and validation attempts.
- Analysis jobs reference their input and/or case scope.
- Variant identity may be shared conceptually, while observations are sample/case-specific.
- Annotations reference variant observations or variants and retain source/version provenance.
- Evidence records link to source documents/passages and relevant research findings.
- Reports link to case data and the exact evidence/processing versions used.

## 8. Invariants

- Organization ownership must be derived from trusted server-side context.
- Cross-organization relationships must be prevented by application authorization and database constraints.
- Storage keys and credentials are not ordinary API response fields.
- File integrity verification is distinct from file-format validation.
- A successful upload does not imply a valid VCF.
- A validated VCF does not imply scientific or clinical validity.
- A variant annotation is not a diagnosis.
- AI-generated synthesis must retain links to supporting evidence and be reviewable.
