# Chokwadi VERIFY — Azure implementation and deployment plan

## Decision

The selected target is Azure. The initial implementation uses Azure Functions v4 with Node.js 22, Microsoft Entra ID for API authentication, Azure Cosmos DB for NoSQL for claim records, and Microsoft Foundry for server-side evidence-analysis suggestions.

This is an implementation target, not a statement that Azure resources have already been provisioned or deployed.

## Why this design

- Azure Functions provides a small HTTP API surface and keeps model credentials off the public website.
- Microsoft Entra ID gives the API a verifiable user identity and delegated permissions.
- Cosmos DB is a managed document store suitable for claim/evidence records; the API partitions records by owner.
- Microsoft Foundry can be called with a managed identity token rather than a long-lived API key.
- The browser prototype remains separate until sign-in, API integration and staging tests are complete.

Microsoft's current guidance recommends the Node.js v4 programming model for new Functions apps and supports Node.js 22. The Foundry API supports Microsoft Entra ID tokens scoped to `https://ai.azure.com/.default`. Cosmos DB's JavaScript SDK supports managed identity authentication.

## Azure resources to provision

1. Resource group in an approved region.
2. Function App on a supported Linux hosting plan, Node.js 22 runtime, and a Storage Account.
3. System-assigned managed identity for the Function App.
4. Cosmos DB for NoSQL account, database `chokwadi-verify`, containers `claims` and `audit-events`, both partitioned by `/ownerId`.
5. Microsoft Entra ID API application registration with delegated `access_as_user` scope; separate browser client registration.
6. Microsoft Foundry project/resource and a model deployment approved for the workload.
7. Azure Monitor / Application Insights, budget alerts and service-health alerts.

No resources have been created by this repository change. The account, subscription, region, resource names and spend limit must be confirmed in the Azure portal before provisioning.

## Identity and permissions

- Configure the API to validate signed Entra access tokens, tenant, audience and the required delegated scope.
- Configure the browser client to obtain access tokens using MSAL; never store client secrets in browser code.
- Enable the Function App system-assigned managed identity.
- Grant only the required Cosmos DB data-plane permissions to that identity.
- Grant Foundry User to the Function App identity at the narrowest scope.
- Do not use Cosmos account keys or Foundry API keys in source code or browser settings.
- Configure CORS for the exact staging origin only; CORS is not authentication.

## Data and AI boundaries

The first API version stores claims and user-submitted evidence excerpts. It does not fetch URLs. The analysis adapter uses only supplied text and returns structured suggestions tied to evidence IDs. Source text is untrusted input and may contain prompt-injection attempts. The model is instructed to ignore embedded instructions, cite only supplied evidence IDs, report contradictions and missing information, and abstain from truth verdicts or numeric confidence scores.

All AI outputs require human review. The audit event container is application-append-only in this scaffold, not cryptographically tamper-proof or immutable.

## Cost and privacy controls

Before creating resources, set an explicit monthly budget and alerts. Use a low-cost development configuration and avoid storing complete third-party web pages until copyright, source terms, retention and data-protection requirements have been reviewed. Minimise personal data. Do not use confidential material in the prototype.

## Release sequence

1. Review this backend scaffold and run unit tests.
2. Confirm Azure subscription and billing owner, approved region, resource group and budget ceiling.
3. Create resource and app registrations in a private development environment.
4. Configure managed identity and verify token/role assignments.
5. Deploy API privately and run integration tests.
6. Add browser sign-in and API calls using MSAL.
7. Complete security, privacy and source-licensing reviews.
8. Create a private investor-demo staging environment only after all gates pass.

The public GitHub Pages site and the repository's `main` branch remain unchanged. No public deployment is authorised by this plan.

## Official Microsoft references

- [Azure Functions Node.js developer reference](https://learn.microsoft.com/azure/azure-functions/functions-reference-node?pivots=nodejs-model-v4)
- [Azure Cosmos DB JavaScript getting started](https://learn.microsoft.com/azure/cosmos-db/how-to-javascript-get-started)
- [Microsoft Foundry authentication and authorisation](https://learn.microsoft.com/azure/foundry/concepts/authentication-authorization-foundry)
- [Microsoft Foundry Responses API model routing](https://learn.microsoft.com/azure/foundry/openai/how-to/responses-model-routing)
