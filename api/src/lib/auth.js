import { createRemoteJWKSet, jwtVerify } from "jose";

let jwks;
let jwksTenant;

export async function requireUser(request) {
  const tenantId = process.env.ENTRA_TENANT_ID;
  const audience = process.env.ENTRA_API_AUDIENCE;
  if (!tenantId || !audience) {
    const error = new Error("Identity configuration is not complete.");
    error.status = 503;
    throw error;
  }

  const authorization = request.headers.get("authorization") || "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    const error = new Error("A Microsoft Entra access token is required.");
    error.status = 401;
    throw error;
  }

  if (!jwks || jwksTenant !== tenantId) {
    jwks = createRemoteJWKSet(new URL(`https://login.microsoftonline.com/${tenantId}/discovery/v2.0/keys`));
    jwksTenant = tenantId;
  }

  let payload;
  try {
    ({ payload } = await jwtVerify(match[1], jwks, {
      issuer: `https://login.microsoftonline.com/${tenantId}/v2.0`,
      audience
    }));
  } catch {
    const error = new Error("The access token could not be validated.");
    error.status = 401;
    throw error;
  }

  if (payload.tid !== tenantId || typeof payload.oid !== "string") {
    const error = new Error("The access token does not identify an authorised tenant user.");
    error.status = 403;
    throw error;
  }

  const scopes = String(payload.scp || "").split(" ");
  const roles = Array.isArray(payload.roles) ? payload.roles : [];
  if (!scopes.includes("access_as_user") && !roles.includes("Verify.Access")) {
    const error = new Error("The access token does not include the required VERIFY API permission.");
    error.status = 403;
    throw error;
  }

  return { ownerId: payload.oid, tenantId: payload.tid };
}
