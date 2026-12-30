import { app } from "@azure/functions";
import { requireUser } from "../lib/auth.js";
import { appendAuditEvent, getContainers } from "../lib/cosmos.js";
import { analyseWithFoundry } from "../lib/foundry.js";
import { MAX_REQUEST_BYTES, validateClaimInput } from "../lib/validation.js";

const json = (status, body) => ({
  status,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  jsonBody: body
});

async function readJson(request) {
  const length = Number(request.headers.get("content-length") || 0);
  if (length > MAX_REQUEST_BYTES) {
    const error = new Error("Request body is too large.");
    error.status = 413;
    throw error;
  }
  try {
    const body = await request.json();
    if (new TextEncoder().encode(JSON.stringify(body)).length > MAX_REQUEST_BYTES) {
      const error = new Error("Request body is too large.");
      error.status = 413;
      throw error;
    }
    return body;
  } catch (error) {
    if (error.status) throw error;
    const invalid = new Error("Request body must contain valid JSON.");
    invalid.status = 400;
    throw invalid;
  }
}

async function withUser(request, handler) {
  try {
    const user = await requireUser(request);
    return await handler(user);
  } catch (error) {
    const status = Number.isInteger(error.status) ? error.status : 500;
    if (status >= 500) {
      return json(status, { error: status === 500 ? "The service could not complete the request." : error.message });
    }
    return json(status, { error: error.message });
  }
}

app.http("health", {
  route: "health",
  methods: ["GET"],
  authLevel: "anonymous",
  handler: async () => json(200, {
    service: "Chokwadi VERIFY API",
    version: "0.1.0",
    status: "scaffold",
    capabilities: {
      claimStorageConfigured: Boolean(process.env.COSMOS_ENDPOINT),
      foundryConfigured: Boolean(process.env.FOUNDRY_ENDPOINT && process.env.FOUNDRY_DEPLOYMENT),
      authenticatedApi: Boolean(process.env.ENTRA_TENANT_ID && process.env.ENTRA_API_AUDIENCE)
    },
    note: "Health status does not mean that the service is production-ready."
  })
});

app.http("createClaim", {
  route: "claims",
  methods: ["POST"],
  authLevel: "anonymous",
  handler: async request => withUser(request, async user => {
    let input;\n    try { input = validateClaimInput(await readJson(request)); }\n    catch (error) { error.status = 400; throw error; }
    const { claims, audit } = await getContainers();
    const now = new Date().toISOString();
    const record = {
      id: crypto.randomUUID(),
      ownerId: user.ownerId,
      schemaVersion: 1,
      createdAt: now,
      updatedAt: now,
      ...input,
      analysis: null
    };
    await claims.items.create(record);
    await appendAuditEvent(audit, {
      ownerId: user.ownerId,
      claimId: record.id,
      actorId: user.ownerId,
      action: "CLAIM_CREATED",
      rationale: "Claim and user-submitted evidence registered."
    });
    return json(201, { id: record.id, createdAt: record.createdAt });
  })
});

app.http("getClaim", {
  route: "claims/{id}",
  methods: ["GET"],
  authLevel: "anonymous",
  handler: async (request) => withUser(request, async user => {
    const { claims } = await getContainers();
    try {
      const { resource } = await claims.item(request.params.id, user.ownerId).read();
      if (!resource) return json(404, { error: "Review not found." });
      return json(200, resource);
    } catch (error) {
      if (error.code === 404) return json(404, { error: "Review not found." });
      throw error;
    }
  })
});

app.http("analyseClaim", {
  route: "claims/{id}/analyse",
  methods: ["POST"],
  authLevel: "anonymous",
  handler: async request => withUser(request, async user => {
    const { claims, audit } = await getContainers();
    let record;
    try {
      ({ resource: record } = await claims.item(request.params.id, user.ownerId).read());
    } catch (error) {
      if (error.code === 404) return json(404, { error: "Review not found." });
      throw error;
    }
    if (!record) return json(404, { error: "Review not found." });
    const analysis = await analyseWithFoundry(record);
    const updated = {
      ...record,
      analysis: {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        modelDeployment: process.env.FOUNDRY_DEPLOYMENT,\n        promptVersion: "verify-evidence-review-v1",
        status: "AI_SUGGESTION_REQUIRES_HUMAN_REVIEW",
        result: analysis
      },
      updatedAt: new Date().toISOString()
    };
    await claims.item(record.id, user.ownerId).replace(updated);
    await appendAuditEvent(audit, {
      ownerId: user.ownerId,
      claimId: record.id,
      actorId: user.ownerId,
      action: "AI_ANALYSIS_CREATED",
      rationale: "AI-generated evidence suggestions saved for mandatory human review."
    });
    return json(200, updated.analysis);
  })
});
