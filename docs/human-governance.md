# Chokwadi VERIFY — human governance model

## Roles

- **Submitter:** defines the claim and supplies candidate evidence.
- **Evidence reviewer:** checks provenance, relevance, context and counter-evidence.
- **Approver:** reviews material conclusions and approves release where required.
- **Administrator:** manages access and retention; cannot silently rewrite review history.

In a small pilot, one person may hold multiple roles, but the interface and report must disclose that independence was not achieved.

## Mandatory review gates

1. Claim scope and wording confirmed.
2. Source provenance and dates checked, or explicitly marked unverified.
3. Supporting, conflicting and contextual evidence considered.
4. Methods, limitations, conflicts of interest and missing evidence recorded.
5. AI suggestions, if introduced, checked against cited source passages.
6. Reviewer records a reasoned assessment and uncertainty.
7. A second approver is required for high-impact or externally published assessments.
8. Corrections create a new event; prior decisions are retained and linked, not overwritten.

## Decision vocabulary

Use bounded labels such as “evidence appears supportive”, “mixed or conflicting”, “insufficient evidence”, “not assessed”, and “human reviewer considers well supported/unsupported”. Labels describe the reviewed record and must not be presented as an absolute truth score.

## Audit event fields

Each event should include event ID, claim/evidence ID, actor ID and role, action, timestamp, prior and new state, rationale, related source spans, analysis run/version if applicable, and correlation ID. Audit events should be append-only in the production service and access-controlled.

## Escalation

Pause publication and escalate when evidence is contradictory, source provenance is unclear, the claim is high-impact, personal data is involved, the reviewer has a conflict of interest, or the model cannot cite the underlying source text.

## Pilot restrictions

The present static prototype is not an authenticated or tamper-evident audit system. Its local browser storage is not suitable for confidential information, regulated records or consequential decisions. Do not describe the current version as satisfying the production governance controls above.
