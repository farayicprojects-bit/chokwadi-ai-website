# Chokwadi AI — Evidence Before Action

Official website and product showcase for Chokwadi AI, building evidence intelligence and AI trust infrastructure.

## Chokwadi VERIFY

The current `verify/` experience is an early, browser-based, human-led evidence-recording prototype. It lets a reviewer record a claim, add user-supplied sources and excerpts, classify their apparent relationship to the claim, complete a coverage checklist, record a human review status, and export a JSON or printable report.

### Current limitations

- It does not retrieve web pages or independently authenticate sources.
- It does not check URL availability, publication provenance, or content changes.
- It does not use an AI model to analyse evidence or determine truth.
- It does not calculate a truth score or confidence score.
- It does not yet provide secure multi-user accounts or a hosted database.
- It must not be used as the sole basis for high-stakes decisions.

## Local development

Requirements: Node.js 22+, npm, and Python 3.

```bash
npm install
npx playwright install chromium
npm test
```

Playwright starts a local static server and runs browser workflow tests against `/verify/`.

## Product roadmap

1. Quality assurance: automated browser tests and regression checks.
2. Product experience: accessibility, review traceability, local draft recovery, and reporting.
3. Intelligence layer: secure server-side source retrieval, provenance capture, extraction, and AI-assisted comparison with explicit citations and uncertainty.
4. Human oversight: reviewer identity/role, approval gates, audit events, escalation, and correction history.
5. Investor demonstration: a clearly labelled staging environment, scripted scenarios, architecture and limitations documentation, and a reproducible demonstration.

Stages 3–4 require a separately deployed backend, secure secret management, data protection design, source-provider terms review, and evaluation against representative test cases. No API keys or credentials belong in browser code or this repository.

## Azure backend scaffold

An initial, separate Azure Functions API scaffold is in `api/`. It includes Microsoft Entra bearer-token validation, Cosmos DB access using managed identity, and a Microsoft Foundry analysis adapter. It is not deployed and is not connected to the static browser prototype yet.

See [the Azure implementation and deployment plan](docs/azure-deployment.md) and [API setup notes](api/README.md). Provisioning, tenant/app registrations, role assignments, budget approval, private staging, browser sign-in, integration tests and security review remain outstanding. Do not put credentials in this repository.
