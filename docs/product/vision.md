# OncoTrace AI — Product Vision

## 1. Product statement

OncoTrace AI is an AI-assisted genomics research and evidence platform. It helps a bioinformatics analyst organize an investigation, manage samples and genomic input files, validate and process VCF data, explore variants, inspect scientific evidence, and prepare traceable research reports.

The product combines four capabilities:

1. **Research workspace:** organizations, cases, samples, files and collaboration boundaries.
2. **Genomics workflow:** secure file ingestion, validation, processing, variants and annotation provenance.
3. **Evidence intelligence:** curated sources, searchable evidence and traceable source passages.
4. **AI research assistance:** natural-language questions, controlled application tools, retrieval-augmented answers and reviewable report drafts.

## 2. Primary user

The primary user is a bioinformatics analyst working on research investigations. The MVP optimizes for an analyst who needs to organize genomic inputs and move from a VCF file to inspectable research findings.

## 3. User problem

Genomics research work can be fragmented across file storage, spreadsheets, analysis tools, publications and manually assembled reports. This makes it difficult to maintain a coherent link between:

- the research case and its samples;
- the original input file and its integrity;
- the processing and annotation versions;
- a variant observation and its scientific evidence;
- an AI-generated summary and the sources supporting it.

OncoTrace aims to make these relationships explicit and auditable.

## 4. Product promise

Provide one coherent research workflow in which input data, processing history, variant findings, evidence and generated summaries remain connected and traceable.

## 5. MVP workflow

1. A user is authenticated and has access to an organization.
2. The user creates or opens a research case.
3. The user registers a sample.
4. The user registers a VCF file.
5. The backend creates a short-lived authorization for direct upload to private object storage.
6. The browser uploads the file directly to storage.
7. The backend verifies object existence, byte size and SHA-256 checksum.
8. An asynchronous worker validates the VCF structure.
9. Validated VCF data becomes eligible for downstream variant processing.

The currently implemented workflow reaches successful upload completion and integrity verification. VCF parsing/validation and downstream analysis remain planned.

## 6. Product boundaries and non-goals

OncoTrace is a research and portfolio project, not a clinical system.

Out of scope for the initial product:

- clinical diagnosis or treatment recommendations;
- patient-care or clinical-decision workflows;
- claims of clinical validity or regulatory certification;
- autonomous clinical interpretation;
- real-patient or regulated clinical-data processing in development/demo environments;
- building a complete FASTQ alignment and variant-calling pipeline;
- microservices before there is a demonstrated operational need.

The data model may recognize multiple genomic file types, but the first end-to-end processing pipeline will focus on VCF. FASTQ, BAM, CRAM, BED and other formats should not receive full processing support merely because metadata registration accepts them.

## 7. AI principles

The AI assistant is a research aid, not an authority.

- Answers should be grounded in authorized case data and curated evidence.
- Citations must point to inspectable sources and passages.
- The system must distinguish source facts from generated synthesis.
- It must express uncertainty and abstain when evidence is insufficient.
- It must not diagnose, recommend treatment or imply clinical validity.
- Tool access must be allowlisted, schema-validated and authorization-checked.
- The model must never receive unrestricted SQL or arbitrary internal service access.
- Retrieval must enforce organization and case boundaries.
- Prompt injection in documents and retrieved content must be treated as untrusted input.
- Human review is required before a report is finalized.

## 8. Success criteria

The product is successful as an MVP when a reviewer can create a case, register a sample, upload a VCF to private storage, verify its integrity, validate it asynchronously and inspect the resulting status.

The research platform milestone adds variant exploration, versioned annotations and curated evidence.

The AI milestone adds evaluated, citation-backed research assistance with tenant isolation and controlled tools.

The final portfolio demonstration should show the complete workflow and make the distinction between implemented, simulated and planned capabilities explicit.
