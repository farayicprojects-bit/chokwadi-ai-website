# Chokwadi VERIFY — target architecture

## Current implementation boundary

The browser application is a static, human-led evidence register. Browser-local draft recovery is convenience storage only; it is not a secure database, audit log, or multi-user record system. The current application does not fetch sources or call an AI model.

## Proposed production architecture

1. **Web client** — claim intake, evidence review, reviewer workflow, accessible reporting.
2. **API gateway** — authenticated requests, rate limits, request validation, CSRF protection where cookie sessions are used.
3. **Identity and access** — organisation membership, reviewer roles, least privilege, MFA for privileged users.
4. **Evidence ingestion service** — controlled source connectors and user-provided document ingestion. Network retrieval must use SSRF protections, strict egress allow-lists where possible, DNS/IP validation at connection time, redirect revalidation, response-size and time limits, content-type checks, malware scanning for uploads, and immutable retrieval metadata.
5. **Evidence store** — encrypted object storage for permitted source snapshots; relational metadata store for claim, source, excerpt, provenance, reviewer and audit records. Retention and deletion policies must be configurable.
6. **Analysis orchestration** — model calls only from server-side services; prompt-injection-resistant treatment of source content as untrusted data; structured outputs with source-span references; model/version/prompt provenance; no unsupported truth verdicts.
7. **Human review service** — approval gates, reviewer notes, conflict handling, escalation, correction history and signed decision events.
8. **Observability** — redacted logs, security monitoring, cost controls, incident response and evaluation telemetry.

## Evidence record minimum fields

- Stable evidence ID and associated claim ID.
- Submitted URL or uploaded object reference.
- Retrieved timestamp, publisher/author when available, publication date when available.
- Retrieval method, response status, content hash, MIME type and extraction version.
- Excerpt text with source offsets/page references where available.
- User's initial relationship label, kept distinct from model suggestions.
- Analysis run ID, model/version, prompt version and structured citation links.
- Reviewer identity, decision, rationale, timestamp and subsequent correction events.

## AI analysis requirements

The model may propose source summaries, claim decomposition, evidence relationships, contradictions, missing evidence and uncertainty. Every material assertion must link to one or more source spans. The system must preserve disagreement and missing information, distinguish primary from secondary sources, and abstain when evidence is inadequate. It must never equate fluent output or source count with truth.

## Security and privacy gates before deployment

- Threat model and security review, including SSRF, prompt injection, malicious files, XSS, CSRF, IDOR, data leakage and denial of service.
- Secret manager for provider credentials; no secrets in Git, browser code, build logs or client bundles.
- Data protection impact assessment, lawful basis, notice, retention/deletion and cross-border transfer review appropriate to operating jurisdictions.
- Vendor terms, source licensing, robots/access policies and copyright review.
- Backup/restore, incident response, vulnerability management and independent penetration testing.
- No production deployment until these controls and an accountable operator are in place.

## Required external decisions and resources

A production service needs an approved hosting environment, identity provider, database/object storage, model provider and credentials, source retrieval providers, budget limits, data-protection ownership, and an approved retention policy. None should be silently assumed or embedded in this public repository.
