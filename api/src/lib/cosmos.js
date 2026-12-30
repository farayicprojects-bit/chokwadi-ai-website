import { CosmosClient } from "@azure/cosmos";
import { DefaultAzureCredential } from "@azure/identity";

let containersPromise;

export async function getContainers() {
  if (!process.env.COSMOS_ENDPOINT) {
    const error = new Error("Cosmos DB is not configured.");
    error.status = 503;
    throw error;
  }
  if (!containersPromise) {
    const credential = new DefaultAzureCredential();
    const client = new CosmosClient({
      endpoint: process.env.COSMOS_ENDPOINT,
      aadCredentials: credential
    });
    const database = client.database(process.env.COSMOS_DATABASE || "chokwadi-verify");
    containersPromise = Promise.resolve({
      claims: database.container(process.env.COSMOS_CLAIMS_CONTAINER || "claims"),
      audit: database.container(process.env.COSMOS_AUDIT_CONTAINER || "audit-events")
    });
  }
  return containersPromise;
}

export async function appendAuditEvent(container, event) {
  await container.items.create({
    id: crypto.randomUUID(),
    ...event,
    eventAt: new Date().toISOString()
  });
}
