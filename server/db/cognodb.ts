 /**
 * DevGraph - CognoDB Database Connection
 *
 * Responsibilities:
 * - Read CognoDB credentials
 * - Create Neo4j-compatible Bolt driver
 * - Verify connectivity
 * - Execute parameterized Cypher
 * - Return database health
 *
 * Runtime data source:
 * CognoDB only.
 *
 * Seed data is NOT imported here.
 */

import neo4j, {
  Driver,
  Session,
  Record as Neo4jRecord,
} from "neo4j-driver";

import { SystemHealth } from "../../src/types.js";

let driver: Driver | null = null;
let isCognoDBActive = false;
let connectionErrorMessage = "";

export function getCognoDBConfig() {
  const uri = process.env.COGNODB_URI?.trim();
  const username = process.env.COGNODB_USERNAME?.trim();
  const password = process.env.COGNODB_PASSWORD;

  return {
    uri: uri || "",
    username: username || "",
    password: password || "",
    isConfigured: Boolean(
      uri && username && password
    ),
  };
}

export async function initCognoDB(): Promise<boolean> {
  const config = getCognoDBConfig();

  if (!config.isConfigured) {
    isCognoDBActive = false;

    connectionErrorMessage =
      "CognoDB credentials are not configured. Check COGNODB_URI, COGNODB_USERNAME and COGNODB_PASSWORD.";

    console.error(
      "[DevGraph CognoDB] Missing database environment variables."
    );

    return false;
  }

  try {
    if (driver) {
      await driver.close();
      driver = null;
    }

    console.log(
      "[DevGraph CognoDB] Connecting to CognoDB..."
    );

    driver = neo4j.driver(
      config.uri,
      neo4j.auth.basic(
        config.username,
        config.password
      ),
      {
        maxConnectionPoolSize: 50,
        connectionTimeout: 10000,
        disableLosslessIntegers: true,
      }
    );

    await driver.verifyConnectivity();

    const serverInfo =
      await driver.getServerInfo();

    isCognoDBActive = true;
    connectionErrorMessage = "";

    console.log(
      `[DevGraph CognoDB] Connected successfully. Server: ${
        serverInfo.agent || "CognoDB"
      }`
    );

    return true;
  } catch (error: unknown) {
    isCognoDBActive = false;

    connectionErrorMessage =
      error instanceof Error
        ? error.message
        : "Unable to connect to CognoDB.";

    console.error(
      "[DevGraph CognoDB] Connection failed:",
      connectionErrorMessage
    );

    if (driver) {
      try {
        await driver.close();
      } catch {
        // Ignore cleanup errors.
      }

      driver = null;
    }

    return false;
  }
}

export function isCognoDBConnected(): boolean {
  return (
    isCognoDBActive &&
    driver !== null
  );
}

export async function runCypher<
  T = Record<string, unknown>
>(
  cypher: string,
  params: Record<string, unknown> = {}
): Promise<{
  records: T[];
  executionTimeMs: number;
}> {
  if (!driver || !isCognoDBActive) {
    throw new Error(
      "DATABASE_UNAVAILABLE: CognoDB is not currently connected."
    );
  }

  const startTime = Date.now();

  let session: Session | null = null;

  try {
    session = driver.session();

    const result =
      await session.run(
        cypher,
        params
      );

    const records =
      result.records.map(
        (record: Neo4jRecord) =>
          record.toObject() as T
      );

    return {
      records,
      executionTimeMs:
        Date.now() - startTime,
    };
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : "CognoDB query failed.";

    console.error(
      "[DevGraph CognoDB] Cypher query failed:",
      message
    );

    throw new Error(
      `DATABASE_QUERY_FAILED: ${message}`
    );
  } finally {
    if (session) {
      await session.close();
    }
  }
}

export async function getSystemHealth(): Promise<SystemHealth> {
  const config =
    getCognoDBConfig();

  const aiProviderConfigured =
    Boolean(
      process.env.AI_API_KEY ||
      process.env.GEMINI_API_KEY ||
      process.env.OPENAI_API_KEY
    );

  const aiProvider =
    process.env.AI_PROVIDER ||
    (process.env.GEMINI_API_KEY
      ? "gemini"
      : process.env.OPENAI_API_KEY
        ? "openai"
        : "none");

  if (!isCognoDBActive || !driver) {
    return {
       status: "error",
      database: "CognoDB",
      uri: maskDatabaseUri(
        config.uri
      ),
      latencyMs: 0,
      nodeCount: 0,
      relCount: 0,
      aiProviderConfigured,
      aiProvider,
      message:
        connectionErrorMessage ||
        "Graph database is currently unavailable.",
    };
  }

  const startTime = Date.now();

  try {
    await runCypher(
      "RETURN 1 AS ping"
    );

    const countResult =
      await runCypher<{
        nodeCount: number;
        relationshipCount: number;
      }>(
        `
        MATCH (n)
        OPTIONAL MATCH ()-[r]->()

        RETURN
          count(DISTINCT n) AS nodeCount,
          count(DISTINCT r) AS relationshipCount
        `
      );

    const counts =
      countResult.records[0];

    return {
      status: "connected",
      database: "CognoDB",
      uri: maskDatabaseUri(
        config.uri
      ),
      latencyMs:
        Date.now() - startTime,
      nodeCount: Number(
        counts?.nodeCount ?? 0
      ),
      relCount: Number(
        counts?.relationshipCount ?? 0
      ),
      aiProviderConfigured,
      aiProvider,
      message:
        "CognoDB connection is healthy.",
    };
  } catch (error: unknown) {
    isCognoDBActive = false;

    connectionErrorMessage =
      error instanceof Error
        ? error.message
        : "CognoDB health check failed.";

    return {
       status: "error",
      database: "CognoDB",
      uri: maskDatabaseUri(
        config.uri
      ),
      latencyMs:
        Date.now() - startTime,
      nodeCount: 0,
      relCount: 0,
      aiProviderConfigured,
      aiProvider,
      message:
        "Graph database is temporarily unavailable.",
    };
  }
}

function maskDatabaseUri(
  uri: string
): string {
  if (!uri) {
    return "";
  }

  try {
    const parsed =
      new URL(uri);

    return `${parsed.protocol}//${parsed.hostname}${
      parsed.port
        ? `:${parsed.port}`
        : ""
    }`;
  } catch {
    return "configured";
  }
}

export async function closeCognoDB(): Promise<void> {
  if (!driver) {
    return;
  }

  try {
    await driver.close();
  } finally {
    driver = null;
    isCognoDBActive = false;
  }
}