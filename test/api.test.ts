/**
 * DevGraph - Integration & Logic Test Suite
 *
 * Run with:
 *   npm test
 *
 * These tests verify:
 * - CognoDB connectivity
 * - Graph size
 * - Parameterized Cypher execution
 * - Skill recommendation traversal
 * - Multi-hop traversal
 * - Graph explorer filtering
 * - AI graph assistant intent execution
 */

import {
  getSystemHealth,
  runCypher,
} from "../server/db/cognodb.js";

import {
  getGraphExplorerData,
} from "../server/db/graphRepository.js";

import {
  CYPHER_QUERIES,
} from "../server/db/queries.js";

import {
  GraphAssistantService,
} from "../server/ai/GraphAssistantService.js";

/* =========================================================
 * TEST RUNNER
 * ======================================================= */

async function runTests(): Promise<void> {
  console.log("");
  console.log("====================================================");
  console.log(" DevGraph - Integration Test Suite");
  console.log("====================================================");
  console.log("");

  let passed = 0;
  let failed = 0;

  function assert(
    condition: boolean,
    testName: string
  ): void {
    if (condition) {
      console.log(
        `  ✅ PASS: ${testName}`
      );
      passed++;
    } else {
      console.error(
        `  ❌ FAIL: ${testName}`
      );
      failed++;
    }
  }

  try {
    /* =====================================================
     * TEST 1 - DATABASE HEALTH
     * =================================================== */

    console.log(
      "Testing CognoDB Health & Telemetry..."
    );

    const health =
      await getSystemHealth();

    assert(
      health.status === "connected",
      "CognoDB connection is healthy"
    );

    assert(
      health.nodeCount >= 80,
      "Graph contains at least 80 nodes"
    );

    assert(
      health.relCount >= 300,
      "Graph contains at least 300 relationships"
    );

    assert(
      typeof health.latencyMs === "number",
      "Database latency is reported"
    );

    /* =====================================================
     * TEST 2 - BASIC CYPHER EXECUTION
     * =================================================== */

    console.log(
      "\nTesting Parameterized Cypher Execution..."
    );

    const ping =
      await runCypher<{
        ping: number;
      }>(
        "RETURN $value AS ping",
        {
          value: 1,
        }
      );

    assert(
      ping.records.length === 1,
      "Parameterized Cypher returns one record"
    );

    assert(
      Number(
        ping.records[0]?.ping
      ) === 1,
      "Parameterized Cypher returns expected value"
    );

    /* =====================================================
     * TEST 3 - SKILL RECOMMENDATION
     * =================================================== */

    console.log(
      "\nTesting Skill Recommendation Traversal..."
    );

    const recommendations =
      await runCypher(
        CYPHER_QUERIES.SKILL_RECOMMENDATIONS,
        {
          roleId:
            "role-react-native",

          knownSkillIds: [
            "skill-dom",
            "skill-async",
            "skill-component-design",
          ],
        }
      );

    assert(
      recommendations.records.length > 0,
      "React Native role returns skill recommendations"
    );

    if (
      recommendations.records.length > 0
    ) {
      const first =
        recommendations.records[0] as Record<
          string,
          unknown
        >;

      assert(
        Boolean(
          first.skillName ||
          first.skillId ||
          first.skill
        ),
        "Recommendation result contains skill information"
      );
    }

    /* =====================================================
     * TEST 4 - MULTI-HOP CAREER TRAVERSAL
     * =================================================== */

    console.log(
      "\nTesting Multi-Hop Career Traversal..."
    );

    const multiHop =
      await runCypher(
        CYPHER_QUERIES.TWO_PLUS_HOP_CAREER_TRAVERSAL,
        {
          developerId:
            "dev-alex",
        }
      );

    assert(
      multiHop.records.length > 0,
      "Developer multi-hop traversal returns results"
    );

    if (
      multiHop.records.length > 0
    ) {
      const first =
        multiHop.records[0] as Record<
          string,
          unknown
        >;

      assert(
        Object.keys(first).length > 0,
        "Multi-hop traversal contains graph data"
      );
    }

    /* =====================================================
     * TEST 5 - RELATIONALLY AWKWARD QUERY
     * =================================================== */

    console.log(
      "\nTesting Variable-Length Graph Traversal..."
    );

    const awkward =
      await runCypher(
        CYPHER_QUERIES.RELATIONALLY_AWKWARD_QUERY,
        {
          developerId:
            "dev-alex",

          roleId:
            "role-react-native",
        }
      );

    assert(
      awkward.records.length > 0,
      "Variable-length traversal returns graph paths"
    );

    if (
      awkward.records.length > 0
    ) {
      const first =
        awkward.records[0] as Record<
          string,
          unknown
        >;

      assert(
        Object.keys(first).length > 0,
        "Traversal result contains path information"
      );
    }

    /* =====================================================
     * TEST 6 - GRAPH EXPLORER
     * =================================================== */

    console.log(
      "\nTesting Graph Explorer..."
    );

    const technologyGraph =
      await getGraphExplorerData(
        "Technology",
        "",
        10
      );

    assert(
      technologyGraph.nodes.length <= 10,
      "Graph explorer respects node limit"
    );

    assert(
      technologyGraph.nodes.every(
        (node) =>
          node.type === "Technology"
      ),
      "Graph explorer filters Technology nodes correctly"
    );

    assert(
      technologyGraph.nodes.length > 0,
      "Graph explorer returns Technology nodes"
    );

    assert(
      Array.isArray(
        technologyGraph.relationships
      ),
      "Graph explorer returns relationships"
    );

    /* =====================================================
     * TEST 7 - GRAPH EXPLORER SEARCH
     * =================================================== */

    console.log(
      "\nTesting Graph Explorer Search..."
    );

    const reactGraph =
      await getGraphExplorerData(
        "Technology",
        "React",
        10
      );

    assert(
      reactGraph.nodes.length > 0,
      "Graph explorer can search for React"
    );

    assert(
      reactGraph.nodes.every(
        (node) =>
          node.label
            .toLowerCase()
            .includes("react") ||
          String(
            node.properties.name ?? ""
          )
            .toLowerCase()
            .includes("react")
      ),
      "Graph explorer search returns matching nodes"
    );

    /* =====================================================
     * TEST 8 - AI GRAPH ASSISTANT
     * =================================================== */

    console.log(
      "\nTesting Graph Assistant..."
    );

    const assistant =
      new GraphAssistantService();

    const aiResponse =
      await assistant.askQuestion({
        question:
          "What should I learn to become a React Native developer?",

        skills: [
          "skill-dom",
          "skill-async",
        ],

        roleId:
          "role-react-native",
      });

    assert(
      aiResponse.intent ===
        "SKILL_RECOMMENDATION",
      "AI assistant detects skill recommendation intent"
    );

    assert(
      aiResponse.executedCypher.length > 10,
      "AI assistant executes a graph query"
    );

    assert(
      typeof aiResponse.answer ===
        "string" &&
        aiResponse.answer.length > 0,
      "AI assistant returns an explanation"
    );

    assert(
      aiResponse.graphContext.nodesCount >= 0,
      "AI response contains graph context"
    );

    /* =====================================================
     * FINAL RESULT
     * =================================================== */

    console.log("");
    console.log(
      "===================================================="
    );

    console.log(
      ` Test Results: ${passed} Passed, ${failed} Failed`
    );

    console.log(
      "===================================================="
    );

    console.log("");

    if (failed > 0) {
      process.exit(1);
    }

    console.log(
      "🎉 All DevGraph tests passed."
    );

    process.exit(0);
  } catch (error: unknown) {
    console.error("");
    console.error(
      "❌ Test execution error:"
    );

    if (error instanceof Error) {
      console.error(
        error.stack ||
          error.message
      );
    } else {
      console.error(error);
    }

    console.error("");

    process.exit(1);
  }
}

/* =========================================================
 * START TESTS
 * ======================================================= */

void runTests();