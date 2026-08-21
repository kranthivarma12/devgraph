/**
 * DevGraph - GraphAssistantService
 *
 * Architecture:
 *
 * User question
 *      ↓
 * Intent detection
 *      ↓
 * Approved / parameterized Cypher
 *      ↓
 * CognoDB
 *      ↓
 * Graph results
 *      ↓
 * AI explanation
 *
 * IMPORTANT:
 * The AI explains graph facts.
 * It does NOT generate or execute arbitrary Cypher.
 */

import { CYPHER_QUERIES } from "../db/queries.js";
import { runCypher } from "../db/cognodb.js";
import { getGraphExplorerData } from "../db/graphRepository.js";

import { AIProvider } from "./AIProvider.js";
import { GeminiProvider } from "./GeminiProvider.js";
import { OpenAIProvider } from "./OpenAIProvider.js";

import {
  AIAskRequest,
  AIAskResponse,
} from "../../src/types.js";

export class GraphAssistantService {
  private aiProvider: AIProvider;

  constructor() {
    const preferredProvider = (
      process.env.AI_PROVIDER || ""
    ).toLowerCase();

    if (preferredProvider === "openai") {
      this.aiProvider = new OpenAIProvider();
    } else {
      this.aiProvider = new GeminiProvider();
    }
  }

  /**
   * Process a user question using predefined graph-query patterns.
   */
  public async askQuestion(
    req: AIAskRequest
  ): Promise<AIAskResponse> {
    const startTime = Date.now();

    const originalQuestion = req.question.trim();
    const q = originalQuestion.toLowerCase();

    let intent = "GENERAL_GRAPH_SEARCH";

    let cypher = CYPHER_QUERIES.GRAPH_EXPLORER;

    let cypherParams: Record<string, unknown> = {
      nodeType: "ALL",
      search: "",
      limit: 20,
    };

    let centerNodeId: string | undefined;

    /*
     * ----------------------------------------------------------------------
     * 1. Skill recommendation
     * ----------------------------------------------------------------------
     *
     * Example:
     * "What should I learn to become a React Native Developer?"
     */
    if (
      q.includes("learn") ||
      q.includes("missing") ||
      q.includes("become") ||
      q.includes("recommend") ||
      q.includes("skills for")
    ) {
      intent = "SKILL_RECOMMENDATION";

      const roleId =
        req.roleId || "role-react-native";

      const knownSkillIds =
        req.skills && req.skills.length > 0
          ? req.skills
          : [];

      cypher =
        CYPHER_QUERIES.SKILL_RECOMMENDATIONS;

      cypherParams = {
        roleId,
        knownSkillIds,
      };

      centerNodeId = roleId;
    }

    /*
     * ----------------------------------------------------------------------
     * 2. Technology relationship / multi-hop discovery
     * ----------------------------------------------------------------------
     */
    else if (
      q.includes("connected to") ||
      q.includes("connection") ||
      q.includes("hops") ||
      q.includes("how is")
    ) {
      intent = "MULTI_HOP_DISCOVERY";

      cypher =
        CYPHER_QUERIES.MULTI_HOP_TECH_DISCOVERY;

      cypherParams = {
        developerId:
          req.developerId || "dev-alex",
        limit: 8,
      };

      centerNodeId =
        req.developerId || "dev-alex";
    }

    /*
     * ----------------------------------------------------------------------
     * 3. Project discovery
     * ----------------------------------------------------------------------
     *
     * Example:
     * "Show me projects using React."
     */
    else if (
      q.includes("project") ||
      q.includes("built") ||
      q.includes("using") ||
      q.includes("stack")
    ) {
      intent = "PROJECT_DISCOVERY";

      cypher =
        CYPHER_QUERIES.RELATED_PROJECTS_BY_TECH;

      cypherParams = {
        techId: "tech-react",
        limit: 5,
      };

      centerNodeId = "tech-react";
    }

    /*
     * ----------------------------------------------------------------------
     * 4. Career path
     * ----------------------------------------------------------------------
     *
     * Example:
     * "What is my career path?"
     */
    else if (
      q.includes("career") ||
      q.includes("path") ||
      q.includes("roadmap")
    ) {
      intent = "CAREER_PATH";

      cypher = CYPHER_QUERIES.SKILL_PATH;

      cypherParams = {
        roleId:
          req.roleId || "role-react-native",

        knownSkillIds:
          req.skills || [],
      };

      centerNodeId =
        req.roleId || "role-react-native";
    }

    /*
     * ----------------------------------------------------------------------
     * 5. General graph search
     * ----------------------------------------------------------------------
     */
    else {
      intent = "GENERAL_GRAPH_SEARCH";

      const searchKeyword =
        q
          .split(/\s+/)
          .filter((word) => word.length > 3)
          .slice(0, 1)[0] || "";

      cypher =
        CYPHER_QUERIES.GRAPH_EXPLORER;

      cypherParams = {
        nodeType: "ALL",
        search: searchKeyword,
        limit: 20,
      };
    }

    /*
     * ----------------------------------------------------------------------
     * Execute the approved parameterized query against CognoDB.
     * ----------------------------------------------------------------------
     */
    const {
      records,
      executionTimeMs,
    } = await runCypher(
      cypher,
      cypherParams
    );

    /*
     * ----------------------------------------------------------------------
     * Ask the configured AI provider to explain the graph facts.
     *
     * The AI receives:
     * - original question
     * - detected intent
     * - executed query
     * - parameters
     * - actual graph records
     *
     * It does NOT receive database credentials.
     * ----------------------------------------------------------------------
     */
    const isConfigured =
      this.aiProvider.isConfigured();

    const explanation =
      await this.aiProvider.explainGraphResult({
        question: originalQuestion,
        intent,
        cypher,
        cypherParameters: cypherParams,
        graphResults: records,
      });

    /*
     * ----------------------------------------------------------------------
     * Get the visual graph for React Flow.
     *
     * This also comes from CognoDB.
     * ----------------------------------------------------------------------
     */
    const visualGraph =
      await getGraphExplorerData(
        "ALL",
        "",
        25,
        centerNodeId
      );

    const latencyMs =
      Date.now() - startTime;

    /*
     * ----------------------------------------------------------------------
     * Return a clean response to the API layer.
     * ----------------------------------------------------------------------
     */
    return {
      answer: explanation,

      intent,

      executedCypher: cypher
        .replace(/\s+/g, " ")
        .trim(),

      cypherParameters: cypherParams,

      graphContext: {
        nodesCount:
          visualGraph.nodes.length,

        relationshipsCount:
          visualGraph.relationships.length,

        summary:
          `Retrieved ${records.length} graph records from CognoDB in ${executionTimeMs}ms`,

        rawResultsSample:
          records.slice(0, 5),
      },

      graphData: visualGraph,

      isAiGenerated: isConfigured,

      provider: isConfigured
        ? this.aiProvider.name
        : "Deterministic Graph Engine (AI API key optional)",

      latencyMs,
    };
  }
}