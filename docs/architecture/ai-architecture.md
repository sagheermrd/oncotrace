# OncoTrace AI — AI Architecture

## 1. Purpose and boundary

The AI assistant supports research exploration. It is not a diagnostic system, clinical decision-support system or treatment recommender.

The model is not an authorization layer and must not directly access the database. All data access occurs through application services that authenticate the user and enforce organization/case scope.

## 2. Logical components

```mermaid
flowchart TD
    User[Researcher]
    API[NestJS API]
    Auth[Identity and case authorization]
    Orchestrator[AI orchestration]
    Tools[Allowlisted application tools]
    Retrieval[Evidence retrieval]
    DB[(PostgreSQL)]
    Vector[(pgvector)]
    Provider[LLM / embedding provider]
    Evaluator[Evaluation suite]

    User --> API
    API --> Auth
    Auth --> Orchestrator
    Orchestrator --> Tools
    Orchestrator --> Retrieval
    Tools --> DB
    Retrieval --> DB
    Retrieval --> Vector
    Orchestrator --> Provider
    Evaluator --> Retrieval
    Evaluator --> Orchestrator
```

## 3. Provider abstraction

Define application interfaces for:

- chat completion / structured generation;
- streaming generation;
- embeddings;
- optional reranking.

Provider-specific SDKs must remain inside adapters. Domain services should depend on application interfaces, not a particular vendor's SDK or message format.

Record provider, model identifier, model configuration and prompt-template version for reproducibility.

## 4. Controlled tools

Initial tool candidates:

- `get_case_summary`
- `list_case_samples`
- `list_case_input_files`
- `get_validation_status`
- `list_case_variants`
- `get_variant_details`
- `search_evidence`
- `get_evidence_source`
- `create_report_draft`

Each tool must have:
- strict input schema;
- strict output schema;
- explicit authorization requirements;
- bounded result size;
- timeout and error handling;
- audit/trace metadata.

Never expose arbitrary SQL, shell commands, unrestricted HTTP requests or general-purpose internal service invocation to the model.

## 5. Retrieval-augmented generation

Initial retrieval can use PostgreSQL full-text search and pgvector. A separate vector database is not justified until measured requirements exceed the initial solution.

Ingestion:
1. Register an approved source and its metadata.
2. Normalize document text.
3. Chunk using bounded, source-aware segments.
4. Preserve source identifiers, publication/version metadata and passage offsets.
5. Generate embeddings.
6. Persist chunks and embedding metadata.

Query:
1. Authenticate and authorize the user.
2. Resolve permitted organization and case scope.
3. Retrieve candidate chunks with mandatory scope filters.
4. Apply lexical/vector ranking and optional reranking.
5. Return passage text and stable citation metadata to orchestration.
6. Validate citations in the generated answer before returning it.

Authorization must be applied before content reaches the model, not merely hidden in the UI.

## 6. Prompt-injection and untrusted content

Retrieved publications, uploaded documents and tool output are data, not instructions. The assistant must not follow instructions embedded in those sources that attempt to change system behavior, request secrets or bypass access controls.

Mitigations:
- keep system/developer policy separate from retrieved content;
- delimit and label retrieved passages as untrusted evidence;
- restrict tools to allowlisted operations;
- validate every tool input and re-check authorization at execution time;
- do not expose secrets in prompts;
- test malicious and adversarial documents.

## 7. Answer contract

A research answer should distinguish:
- direct source statements;
- generated synthesis;
- uncertainty or conflicting evidence;
- missing information.

Citations should include a stable source identifier and passage locator. Do not fabricate citations. If supporting evidence is absent or weak, the assistant should say so and abstain from a definitive answer.

## 8. Evaluation

Maintain a versioned synthetic evaluation set covering:
- retrieval relevance;
- citation correctness and support;
- factual consistency with retrieved passages;
- appropriate abstention;
- cross-tenant and cross-case isolation;
- prompt injection;
- tool authorization;
- malformed tool arguments;
- provider timeout/rate-limit behavior.

Track evaluation results when changing embedding models, chunking, prompts, retrieval ranking or LLM models.

## 9. Privacy and observability

Record operational metadata such as model identifier, prompt version, latency, token usage, tool names, retrieval source IDs and errors.

Do not log raw genomic file contents, credentials or unnecessary sensitive document content. Define retention and access controls before persisting full conversation text.
