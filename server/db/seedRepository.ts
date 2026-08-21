/**
 * DevGraph - CognoDB Seed Repository
 *
 * Responsibilities:
 * - Read the static DevGraph dataset
 * - Create graph indexes
 * - Insert nodes into CognoDB
 * - Insert relationships into CognoDB
 * - Verify the final graph size
 *
 * This file contains database SEEDING logic only.
 *
 * Runtime application data must come from CognoDB.
 */

import {
  runCypher,
} from "./cognodb.js";

import {
  domains,
  companies,
  roles,
  technologies,
  skills,
  projects,
  developers,
  relationships,
} from "../data/seedData.js";

export interface SeedResult {
  success: boolean;
  nodeCount: number;
  relCount: number;
  message: string;
}

/* =========================================================
 * SAFE IDENTIFIER
 * ======================================================= */

function safeIdentifier(
  value: string
): string {
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(value)) {
    throw new Error(
      `Invalid graph identifier: ${value}`
    );
  }

  return value;
}

/* =========================================================
 * CREATE INDEXES
 * ======================================================= */

async function createIndexes(): Promise<void> {
  const labels = [
    "Domain",
    "Company",
    "Role",
    "Technology",
    "Skill",
    "Project",
    "Developer",
  ];

  for (const label of labels) {
    const safeLabel =
      safeIdentifier(label);

    try {
      await runCypher(
        `CREATE INDEX ${safeLabel.toLowerCase()}_id_index IF NOT EXISTS
         FOR (n:${safeLabel})
         ON (n.id)`
      );
    } catch (error) {
      /*
       * Some CognoDB versions may not support
       * Neo4j's CREATE INDEX syntax exactly.
       *
       * Index creation is useful but should not
       * prevent the actual seed from running.
       */
      console.warn(
        `[DevGraph Seed] Index creation skipped for ${label}:`,
        error instanceof Error
          ? error.message
          : error
      );
    }
  }

  console.log(
    "✅ Indexes ready."
  );
}

/* =========================================================
 * INSERT NODES
 * ======================================================= */

async function seedNodes(
  label: string,
  nodes: Array<Record<string, unknown>>
): Promise<number> {
  const safeLabel =
    safeIdentifier(label);

  let processed = 0;

  for (const node of nodes) {
    if (!node.id) {
      throw new Error(
        `Node in ${label} is missing an id.`
      );
    }

    await runCypher(
      `
      MERGE (n:${safeLabel} {id: $id})
      SET n += $properties
      `,
      {
        id: String(node.id),
        properties: node,
      }
    );

    processed++;
  }

  return processed;
}

/* =========================================================
 * INSERT RELATIONSHIPS
 * ======================================================= */

async function seedRelationships(): Promise<number> {
  let processed = 0;

  for (const relationship of relationships) {
    const source =
      String(relationship.source);

    const target =
      String(relationship.target);

    const type =
      safeIdentifier(
        relationship.type
      );

    await runCypher(
      `
      MATCH (source {id: $source})
      MATCH (target {id: $target})
      MERGE (source)-[r:${type}]->(target)
      SET r += $properties
      `,
      {
        source,
        target,
        properties:
          relationship.properties ?? {},
      }
    );

    processed++;
  }

  return processed;
}

/* =========================================================
 * VERIFY GRAPH
 * ======================================================= */

async function verifyGraph(): Promise<{
  nodeCount: number;
  relCount: number;
}> {
  const result =
    await runCypher<{
      nodeCount: number;
      relCount: number;
    }>(
      `
      MATCH (n)
      OPTIONAL MATCH ()-[r]->()

      RETURN
        count(DISTINCT n) AS nodeCount,
        count(DISTINCT r) AS relCount
      `
    );

  const row =
    result.records[0];

  return {
    nodeCount: Number(
      row?.nodeCount ?? 0
    ),
    relCount: Number(
      row?.relCount ?? 0
    ),
  };
}

/* =========================================================
 * MAIN SEED FUNCTION
 * ======================================================= */

export async function seedCognoDBInstance(): Promise<SeedResult> {
  try {
    console.log("");
    console.log(
      "📦 Preparing DevGraph dataset..."
    );

    const expectedNodes =
      domains.length +
      companies.length +
      roles.length +
      technologies.length +
      skills.length +
      projects.length +
      developers.length;

    console.log(
      `📦 Nodes prepared: ${expectedNodes}`
    );

    console.log(
      `🔗 Relationships prepared: ${relationships.length}`
    );

    /* -----------------------------------------------------
     * INDEXES
     * --------------------------------------------------- */

    console.log("");
    console.log(
      "⚙️ Creating indexes..."
    );

    await createIndexes();

    /* -----------------------------------------------------
     * NODES
     * --------------------------------------------------- */

    console.log("");
    console.log(
      "🌱 Creating graph nodes..."
    );

    let nodeCount = 0;

    nodeCount += await seedNodes(
      "Domain",
      domains
    );

    nodeCount += await seedNodes(
      "Company",
      companies
    );

    nodeCount += await seedNodes(
      "Role",
      roles
    );

    nodeCount += await seedNodes(
      "Technology",
      technologies
    );

    nodeCount += await seedNodes(
      "Skill",
      skills
    );

    nodeCount += await seedNodes(
      "Project",
      projects
    );

    nodeCount += await seedNodes(
      "Developer",
      developers
    );

    console.log(
      `✅ ${nodeCount} nodes processed.`
    );

    /* -----------------------------------------------------
     * RELATIONSHIPS
     * --------------------------------------------------- */

    console.log("");
    console.log(
      "🔗 Creating graph relationships..."
    );

    const relCount =
      await seedRelationships();

    console.log(
      `✅ ${relCount} relationships processed.`
    );

    /* -----------------------------------------------------
     * VERIFY
     * --------------------------------------------------- */

    console.log("");
    console.log(
      "🔍 Verifying CognoDB graph..."
    );

    const verification =
      await verifyGraph();

    console.log("");
    console.log(
      "---------------- Verification ----------------"
    );

    console.log(
      `Nodes in CognoDB:         ${verification.nodeCount}`
    );

    console.log(
      `Relationships in CognoDB: ${verification.relCount}`
    );

    console.log(
      "-----------------------------------------------"
    );

    const success =
      verification.nodeCount >= 80 &&
      verification.relCount >= 300;

    return {
      success,
      nodeCount:
        verification.nodeCount,
      relCount:
        verification.relCount,
      message: success
        ? "Assignment graph-size requirement satisfied."
        : `Graph size requirement not satisfied. Expected >=80 nodes and >=300 relationships, received ${verification.nodeCount} nodes and ${verification.relCount} relationships.`,
    };
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : String(error);

    console.error(
      "[DevGraph Seed] Failed:",
      message
    );

    return {
      success: false,
      nodeCount: 0,
      relCount: 0,
      message,
    };
  }
}