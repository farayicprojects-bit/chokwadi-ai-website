# Chokwadi VERIFY API — Azure backend scaffold

This is an early backend scaffold for the separate VERIFY prototype. It is not deployed and is not yet connected to the browser interface.

## Azure target

- Azure Functions v4, Node.js 22.
- Microsoft Entra ID access-token validation in the API.
- Azure Cosmos DB for NoSQL, accessed with the Function App managed identity.
- Microsoft Foundry Responses API, accessed with the Function App managed identity.
- Azure Monitor / Application Insights for operational telemetry.

The service deliberately does not fetch arbitrary URLs. Source ingestion needs a separate SSRF-resistant retrieval service, egress controls, content scanning and licensing review before it is enabled.

## API routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Non-sensitive configuration status |
| POST | `/api/claims` | Store a claim and user-supplied evidence |
| GET | `/api/claims/{id}` | Read a review owned by the signed-in user |
| POST | `/api/claims/{id}/analyse` | Request AI suggestions from supplied excerpts |

The API validates Microsoft Entra bearer tokens. Register an API application in the intended tenant, expose the delegated scope `access_as_user`, and configure the client application to request that scope. Set `ENTRA_TENANT_ID` and `ENTRA_API_AUDIENCE` in the Function App settings. Do not use Function keys in browser code.

## Cosmos DB

Create a database named `chokwadi-verify` and two containers:

- `claims`, partition key `/ownerId`
- `audit-events`, partition key `/ownerId`

Grant the Function App's system-assigned managed identity the least-privilege Cosmos DB data-plane role required to read and write those containers. Do not put Cosmos account keys in application settings.

Audit events are append-only at the application level in this scaffold. This is not yet tamper-proof or immutable audit storage; production requires stricter RBAC, immutable retention and independent security review.

## Microsoft Foundry

Set `FOUNDRY_ENDPOINT` and `FOUNDRY_DEPLOYMENT` to the actual Foundry resource endpoint and deployed model name. Grant the Function App managed identity the Foundry User role at the narrowest applicable scope. The adapter requests an Entra token for `https://ai.azure.com/.default`.

The analysis adapter only reviews supplied claim and excerpt text. It does not retrieve sources or independently authenticate them. Model citations are accepted only when their quoted excerpt is an exact substring of the matching user-supplied excerpt. All outputs are labelled as AI suggestions requiring human review. No numeric confidence score or truth verdict is generated.

## Local setup

1. Install Node.js 22 and Azure Functions Core Tools v4.
2. Copy `.env.example` values into your local environment or `local.settings.json` (keep the latter untracked).
3. Sign in with `az login` so `DefaultAzureCredential` can use your developer identity.
4. Install dependencies with `npm install`.
5. Run tests with `npm test`.
6. Start locally with `npm start`.

Local Cosmos DB and Entra configuration are still required for authenticated persistence tests. Unit tests do not connect to Azure.

## Deployment gates — not yet completed

- Confirm the Azure subscription, billing owner, region, resource group and cost ceiling.
- Register and test the Entra API and browser client applications.
- Provision Function App, Storage Account, Cosmos DB and Foundry deployment.
- Enable managed identity and least-privilege role assignments.
- Configure exact CORS origins only after the approved front-end origin is selected.
- Configure rate limits, request quotas, monitoring, alerting and backup/restore.
- Complete threat model, privacy review, source licensing review and security testing.
- Connect the browser client using MSAL and the Entra API scope.
- Run integration tests in a private staging environment before any public demo.

Do not deploy this scaffold to a public endpoint until the authentication and deployment gates above are completed.

## Continuous integration

The repository quality workflow runs the browser tests, installs this API package's dependencies, runs the API unit tests, and checks the backend JavaScript syntax on development-branch pushes. These checks do not contact Azure services.
