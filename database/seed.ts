 /**
 * DevGraph - CognoDB Seed Runner
 *
 * Run:
 *   npm run seed
 *
 * Responsibilities:
 * - Load environment variables
 * - Connect to CognoDB
 * - Execute the seed repository
 * - Verify the resulting graph
 *
 * Database connection:
 *   server/db/cognodb.ts
 *
 * Seed logic:
 *   server/db/seedRepository.ts
 */

import dotenv from "dotenv";

import {
  initCognoDB,
  getSystemHealth,
  closeCognoDB,
} from "../server/db/cognodb.js";

import {
  seedCognoDBInstance,
} from "../server/db/seedRepository.js";

dotenv.config();

async function runSeed(): Promise<void> {
  console.log("");
  console.log("====================================================");
  console.log(" DevGraph - CognoDB Database Seeding");
  console.log("====================================================");
  console.log("");

  try {
    /* =====================================================
     * 1. CONNECT TO COGNODB
     * =================================================== */

    console.log("🔌 Connecting to CognoDB...");

    const connected = await initCognoDB();

    if (!connected) {
      console.error("");
      console.error("❌ Could not connect to CognoDB.");
      console.error(
        "Check COGNODB_URI, COGNODB_USERNAME and COGNODB_PASSWORD in .env."
      );

      process.exitCode = 1;
      return;
    }

    console.log(
      "✅ CognoDB connection successful."
    );

    console.log("");

    /* =====================================================
     * 2. RUN SEED
     * =================================================== */

    console.log(
      "🌱 Starting graph seed..."
    );

    const result =
      await seedCognoDBInstance();

    console.log("");

    /* =====================================================
     * 3. VERIFY DATABASE
     * =================================================== */

    console.log(
      "🔍 Verifying CognoDB graph..."
    );

    const health =
      await getSystemHealth();

    console.log("");

    console.log(
      "---------------- Verification ----------------"
    );

    console.log(
      `Database:                ${health.database}`
    );

    console.log(
      `Connection Status:       ${health.status}`
    );

    console.log(
      `Nodes in CognoDB:        ${health.nodeCount}`
    );

    console.log(
      `Relationships in CognoDB: ${health.relCount}`
    );

    console.log(
      "-----------------------------------------------"
    );

    /* =====================================================
     * 4. SEED RESULT
     * =================================================== */

    console.log("");

    if (!result.success) {
      console.error(
        "❌ Seed operation failed."
      );

      console.error(
        `Message: ${result.message}`
      );

      process.exitCode = 1;
      return;
    }

    /* =====================================================
     * 5. ASSIGNMENT REQUIREMENT
     * =================================================== */

    if (
      health.nodeCount < 80 ||
      health.relCount < 300
    ) {
      console.error(
        "❌ Graph-size requirement not satisfied."
      );

      console.error(
        `Expected: >= 80 nodes and >= 300 relationships.`
      );

      console.error(
        `Actual:   ${health.nodeCount} nodes and ${health.relCount} relationships.`
      );

      process.exitCode = 1;
      return;
    }

    /* =====================================================
     * 6. SUCCESS
     * =================================================== */

    console.log("");
    console.log(
      "🎉 Assignment graph-size requirement satisfied."
    );

    console.log(
      "🎉 CognoDB seed completed successfully."
    );

    console.log("");
  } catch (error: unknown) {
    console.error("");
    console.error(
      "❌ Fatal seed error:"
    );

    if (error instanceof Error) {
      console.error(
        error.stack || error.message
      );
    } else {
      console.error(error);
    }

    console.error("");

    process.exitCode = 1;
  } finally {
    /*
     * Always close the Bolt driver after the
     * standalone seed operation finishes.
     */
    try {
      await closeCognoDB();
    } catch (error) {
      console.warn(
        "[DevGraph] CognoDB cleanup warning:",
        error instanceof Error
          ? error.message
          : error
      );
    }
  }
}

void runSeed();