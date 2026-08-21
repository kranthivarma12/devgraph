 /**
 * DevGraph Express API Router
 *
 * Responsibilities:
 * - Validate incoming API parameters with Zod
 * - Call the backend database/query layer
 * - Return consistent JSON responses
 * - Never expose database credentials
 * - Never expose a public production seed endpoint
 */

import { Router, Request, Response } from "express";
import { z } from "zod";

import {
  developers,
  skills,
  roles,
  technologies,
  projects,
  companies,
} from "../data/seedData.js";

import {
  getSystemHealth,
  runCypher,
} from "../db/cognodb.js";

import { getGraphExplorerData } from "../db/graphRepository.js";

import { CYPHER_QUERIES } from "../db/queries.js";

import { GraphAssistantService } from "../ai/GraphAssistantService.js";

import {
  SkillPathResult,
  SkillRecommendation,
} from "../../src/types.js";

export const apiRouter = Router();

const graphAssistant = new GraphAssistantService();

/* -------------------------------------------------------------------------- */
/* Validation Schemas                                                         */
/* -------------------------------------------------------------------------- */

const DeveloperIdSchema = z.object({
  id: z.string().trim().min(1),
});

const RoleIdSchema = z.object({
  id: z.string().trim().min(1),
});

const TechIdSchema = z.object({
  id: z.string().trim().min(1),
});

const RecommendationQuerySchema = z.object({
  developerId: z.string().trim().min(1).optional(),
  roleId: z
    .string()
    .trim()
    .min(1)
    .default("role-react-native"),
  skills: z
    .union([
      z.string().trim(),
      z.array(z.string().trim().min(1)),
    ])
    .optional(),
});

const GraphQuerySchema = z.object({
  type: z.string().trim().default("ALL"),
  search: z.string().trim().default(""),
  limit: z.coerce.number().int().min(1).max(100).default(30),
  centerNode: z.string().trim().min(1).optional(),
});

const AIAskSchema = z.object({
  question: z
    .string()
    .trim()
    .min(2, "Question must be at least 2 characters"),
  developerId: z.string().trim().min(1).optional(),
  roleId: z.string().trim().min(1).optional(),
  skills: z.array(z.string().trim().min(1)).optional(),
});

/* -------------------------------------------------------------------------- */
/* Response Helpers                                                           */
/* -------------------------------------------------------------------------- */

function sendSuccess(
  res: Response,
  data: unknown,
  statusCode = 200
) {
  return res.status(statusCode).json({
    success: true,
    data,
  });
}

function sendError(
  res: Response,
  message: string,
  code = "INTERNAL_ERROR",
  statusCode = 500
) {
  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
    },
  });
}

/* -------------------------------------------------------------------------- */
/* 1. Health                                                                  */
/* -------------------------------------------------------------------------- */

apiRouter.get(
  "/health",
  async (_req: Request, res: Response) => {
    try {
      const health = await getSystemHealth();

      const statusCode =
        health.status === "connected" ? 200 : 503;

      return sendSuccess(res, health, statusCode);
    } catch (error: unknown) {
      console.error("[API] Health check failed:", error);

      return sendError(
        res,
        "Graph database is temporarily unavailable.",
        "DATABASE_UNAVAILABLE",
        503
      );
    }
  }
);

/* -------------------------------------------------------------------------- */
/* 2. Developers                                                              */
/* -------------------------------------------------------------------------- */

apiRouter.get(
  "/developers",
  async (_req: Request, res: Response) => {
    try {
      const { records } = await runCypher<{
        developerId: string;
        developerName: string;
        email?: string;
        location?: string;
        yearsExperience?: number;
        skills: unknown[];
      }>(`
        MATCH (d:Developer)
        OPTIONAL MATCH (d)-[:KNOWS]->(s:Skill)
        RETURN
          d.id AS developerId,
          d.name AS developerName,
          d.email AS email,
          d.location AS location,
          d.yearsExperience AS yearsExperience,
          collect(
            CASE
              WHEN s IS NULL THEN NULL
              ELSE {
                id: s.id,
                name: s.name,
                level: s.level
              }
            END
          ) AS skills
        ORDER BY d.name
      `);

      return sendSuccess(res, records);
    } catch (error: unknown) {
      console.error("[API] Developers query failed:", error);

      return sendError(
        res,
        "Unable to load developers from CognoDB.",
        "DATABASE_QUERY_FAILED",
        503
      );
    }
  }
);

apiRouter.get(
  "/developers/:id",
  async (req: Request, res: Response) => {
    const parsed = DeveloperIdSchema.safeParse(req.params);

    if (!parsed.success) {
      return sendError(
        res,
        "Invalid developer ID.",
        "INVALID_PARAMS",
        400
      );
    }

    try {
      const { records } = await runCypher(
        `
          MATCH (d:Developer {id: $developerId})

          OPTIONAL MATCH (d)-[:KNOWS]->(s:Skill)

          OPTIONAL MATCH (d)-[:BUILT]->(p:Project)

          OPTIONAL MATCH (d)-[:WORKED_AT]->(c:Company)

          RETURN
            d {
              .*,
              skills: collect(DISTINCT s {
                id: s.id,
                name: s.name,
                level: s.level,
                description: s.description
              }),
              projects: collect(DISTINCT p {
                id: p.id,
                name: p.name,
                description: p.description
              }),
              companies: collect(DISTINCT c {
                id: c.id,
                name: c.name
              })
            } AS developer
        `,
        {
          developerId: parsed.data.id,
        }
      );

      if (!records.length) {
        return sendError(
          res,
          "Developer not found.",
          "NOT_FOUND",
          404
        );
      }

      return sendSuccess(res, records[0].developer);
    } catch (error: unknown) {
      console.error("[API] Developer details failed:", error);

      return sendError(
        res,
        "Unable to load developer from CognoDB.",
        "DATABASE_QUERY_FAILED",
        503
      );
    }
  }
);

/* -------------------------------------------------------------------------- */
/* 3. Skills                                                                  */
/* -------------------------------------------------------------------------- */

apiRouter.get(
  "/skills",
  async (_req: Request, res: Response) => {
    try {
      const { records } = await runCypher(`
        MATCH (s:Skill)
        RETURN s {
          .*
        } AS skill
        ORDER BY s.name
      `);

      return sendSuccess(
        res,
        records.map((record: any) => record.skill)
      );
    } catch (error: unknown) {
      console.error("[API] Skills query failed:", error);

      return sendError(
        res,
        "Unable to load skills from CognoDB.",
        "DATABASE_QUERY_FAILED",
        503
      );
    }
  }
);

apiRouter.get(
  "/skills/:id",
  async (req: Request, res: Response) => {
    const skillId = req.params.id?.trim();

    if (!skillId) {
      return sendError(
        res,
        "Invalid skill ID.",
        "INVALID_PARAMS",
        400
      );
    }

    try {
      const { records } = await runCypher(
        `
          MATCH (s:Skill {id: $skillId})

          OPTIONAL MATCH (s)-[:PREREQUISITE_OF]->(unlocks:Skill)

          OPTIONAL MATCH (prerequisite:Skill)-[:PREREQUISITE_OF]->(s)

          RETURN
            s {
              .*,
              unlocksSkills: collect(DISTINCT unlocks {
                .*
              }),
              requiredPrerequisites: collect(DISTINCT prerequisite {
                .*
              })
            } AS skill
        `,
        {
          skillId,
        }
      );

      if (!records.length) {
        return sendError(
          res,
          "Skill not found.",
          "NOT_FOUND",
          404
        );
      }

      return sendSuccess(res, records[0].skill);
    } catch (error: unknown) {
      console.error("[API] Skill details failed:", error);

      return sendError(
        res,
        "Unable to load skill from CognoDB.",
        "DATABASE_QUERY_FAILED",
        503
      );
    }
  }
);

/* -------------------------------------------------------------------------- */
/* 4. Roles                                                                   */
/* -------------------------------------------------------------------------- */

apiRouter.get(
  "/roles",
  async (_req: Request, res: Response) => {
    try {
      const { records } = await runCypher(`
        MATCH (r:Role)
        OPTIONAL MATCH (r)-[:REQUIRES]->(s:Skill)

        RETURN
          r {
            .*,
            requiredSkills: collect(DISTINCT s {
              id: s.id,
              name: s.name,
              level: s.level
            })
          } AS role
        ORDER BY r.name
      `);

      return sendSuccess(
        res,
        records.map((record: any) => record.role)
      );
    } catch (error: unknown) {
      console.error("[API] Roles query failed:", error);

      return sendError(
        res,
        "Unable to load roles from CognoDB.",
        "DATABASE_QUERY_FAILED",
        503
      );
    }
  }
);

apiRouter.get(
  "/roles/:id",
  async (req: Request, res: Response) => {
    const parsed = RoleIdSchema.safeParse(req.params);

    if (!parsed.success) {
      return sendError(
        res,
        "Invalid role ID.",
        "INVALID_PARAMS",
        400
      );
    }

    try {
      const { records } = await runCypher(
        `
          MATCH (r:Role {id: $roleId})

          OPTIONAL MATCH (r)-[:REQUIRES]->(s:Skill)

          OPTIONAL MATCH (c:Company)-[:HIRES_FOR]->(r)

          RETURN
            r {
              .*,
              requiredSkills: collect(DISTINCT s {
                .*
              }),
              companies: collect(DISTINCT c {
                .*
              })
            } AS role
        `,
        {
          roleId: parsed.data.id,
        }
      );

      if (!records.length) {
        return sendError(
          res,
          "Role not found.",
          "NOT_FOUND",
          404
        );
      }

      return sendSuccess(res, records[0].role);
    } catch (error: unknown) {
      console.error("[API] Role details failed:", error);

      return sendError(
        res,
        "Unable to load role from CognoDB.",
        "DATABASE_QUERY_FAILED",
        503
      );
    }
  }
);

/* -------------------------------------------------------------------------- */
/* 5. Technologies                                                            */
/* -------------------------------------------------------------------------- */

apiRouter.get(
  "/technologies",
  async (_req: Request, res: Response) => {
    try {
      const { records } = await runCypher(`
        MATCH (t:Technology)
        RETURN t {
          .*
        } AS technology
        ORDER BY t.name
      `);

      return sendSuccess(
        res,
        records.map((record: any) => record.technology)
      );
    } catch (error: unknown) {
      console.error("[API] Technologies query failed:", error);

      return sendError(
        res,
        "Unable to load technologies from CognoDB.",
        "DATABASE_QUERY_FAILED",
        503
      );
    }
  }
);

apiRouter.get(
  "/technologies/:id",
  async (req: Request, res: Response) => {
    const parsed = TechIdSchema.safeParse(req.params);

    if (!parsed.success) {
      return sendError(
        res,
        "Invalid technology ID.",
        "INVALID_PARAMS",
        400
      );
    }

    try {
      const { records } = await runCypher(
        `
          MATCH (t:Technology {id: $techId})

          OPTIONAL MATCH (t)-[:REQUIRES]->(s:Skill)

          OPTIONAL MATCH (t)-[:RELATED_TO]-(related:Technology)

          OPTIONAL MATCH (t)-[:RECOMMENDED_FOR]->(r:Role)

          RETURN
            t {
              .*,
              requiredSkills: collect(DISTINCT s {
                .*
              }),
              relatedTechnologies: collect(DISTINCT related {
                id: related.id,
                name: related.name
              }),
              recommendedRoles: collect(DISTINCT r {
                id: r.id,
                name: r.name
              })
            } AS technology
        `,
        {
          techId: parsed.data.id,
        }
      );

      if (!records.length) {
        return sendError(
          res,
          "Technology not found.",
          "NOT_FOUND",
          404
        );
      }

      return sendSuccess(res, records[0].technology);
    } catch (error: unknown) {
      console.error("[API] Technology details failed:", error);

      return sendError(
        res,
        "Unable to load technology from CognoDB.",
        "DATABASE_QUERY_FAILED",
        503
      );
    }
  }
);

/* -------------------------------------------------------------------------- */
/* 6. Projects                                                                */
/* -------------------------------------------------------------------------- */

apiRouter.get(
  "/projects",
  async (_req: Request, res: Response) => {
    try {
      const { records } = await runCypher(`
        MATCH (p:Project)
        OPTIONAL MATCH (p)-[:USES]->(t:Technology)
        OPTIONAL MATCH (p)-[:BELONGS_TO]->(d:Domain)

        RETURN
          p {
            .*,
            technologies: collect(DISTINCT t {
              id: t.id,
              name: t.name
            }),
            domain: collect(DISTINCT d {
              id: d.id,
              name: d.name
            })[0]
          } AS project
        ORDER BY p.name
      `);

      return sendSuccess(
        res,
        records.map((record: any) => record.project)
      );
    } catch (error: unknown) {
      console.error("[API] Projects query failed:", error);

      return sendError(
        res,
        "Unable to load projects from CognoDB.",
        "DATABASE_QUERY_FAILED",
        503
      );
    }
  }
);

/* -------------------------------------------------------------------------- */
/* 7. Companies                                                                */
/* -------------------------------------------------------------------------- */

apiRouter.get(
  "/companies",
  async (_req: Request, res: Response) => {
    try {
      const { records } = await runCypher(`
        MATCH (c:Company)
        OPTIONAL MATCH (c)-[:HIRES_FOR]->(r:Role)

        RETURN
          c {
            .*,
            roles: collect(DISTINCT r {
              id: r.id,
              name: r.name
            })
          } AS company
        ORDER BY c.name
      `);

      return sendSuccess(
        res,
        records.map((record: any) => record.company)
      );
    } catch (error: unknown) {
      console.error("[API] Companies query failed:", error);

      return sendError(
        res,
        "Unable to load companies from CognoDB.",
        "DATABASE_QUERY_FAILED",
        503
      );
    }
  }
);

/* -------------------------------------------------------------------------- */
/* 8. Recommendations                                                         */
/* -------------------------------------------------------------------------- */

apiRouter.get(
  "/recommendations",
  async (req: Request, res: Response) => {
    const parsed = RecommendationQuerySchema.safeParse(
      req.query
    );

    if (!parsed.success) {
      return sendError(
        res,
        "Invalid recommendation query parameters.",
        "INVALID_PARAMS",
        400
      );
    }

    try {
      let knownSkillIds: string[] = [];

      if (parsed.data.developerId) {
        const result = await runCypher<{ skillId: string }>(
          `
            MATCH (d:Developer {id: $developerId})
                  -[:KNOWS]->(s:Skill)
            RETURN s.id AS skillId
          `,
          {
            developerId: parsed.data.developerId,
          }
        );

        knownSkillIds = result.records.map(
          (record) => String(record.skillId)
        );
      } else if (parsed.data.skills) {
        knownSkillIds = Array.isArray(parsed.data.skills)
          ? parsed.data.skills
          : parsed.data.skills
              .split(",")
              .map((skill) => skill.trim())
              .filter(Boolean);
      }

      const { records } = await runCypher<SkillRecommendation>(
        CYPHER_QUERIES.SKILL_RECOMMENDATIONS,
        {
          roleId: parsed.data.roleId,
          knownSkillIds,
        }
      );

      return sendSuccess(res, records);
    } catch (error: unknown) {
      console.error("[API] Recommendations failed:", error);

      return sendError(
        res,
        "Unable to calculate recommendations from CognoDB.",
        "DATABASE_QUERY_FAILED",
        503
      );
    }
  }
);

/* -------------------------------------------------------------------------- */
/* 9. Graph Explorer                                                          */
/* -------------------------------------------------------------------------- */

apiRouter.get(
  "/graph",
  async (req: Request, res: Response) => {
    const parsed = GraphQuerySchema.safeParse(req.query);

    if (!parsed.success) {
      return sendError(
        res,
        "Invalid graph filter parameters.",
        "INVALID_PARAMS",
        400
      );
    }

    try {
      const graphData = await getGraphExplorerData(
        parsed.data.type,
        parsed.data.search,
        parsed.data.limit,
        parsed.data.centerNode
      );

      return sendSuccess(res, graphData);
    } catch (error: unknown) {
      console.error("[API] Graph explorer failed:", error);

      return sendError(
        res,
        "Graph data is temporarily unavailable.",
        "DATABASE_UNAVAILABLE",
        503
      );
    }
  }
);

/* -------------------------------------------------------------------------- */
/* 10. Skill Path                                                              */
/* -------------------------------------------------------------------------- */

apiRouter.get(
  "/skill-path",
  async (req: Request, res: Response) => {
    const parsed = RecommendationQuerySchema.safeParse(
      req.query
    );

    if (!parsed.success) {
      return sendError(
        res,
        "Invalid skill path query parameters.",
        "INVALID_PARAMS",
        400
      );
    }

    try {
      const developerId =
        parsed.data.developerId || "dev-alex";

      /*
       * Find current developer skills.
       */
      const developerResult = await runCypher<{
        skillId: string;
      }>(
        `
          MATCH (d:Developer {id: $developerId})
                -[:KNOWS]->(s:Skill)
          RETURN s.id AS skillId
        `,
        {
          developerId,
        }
      );

      const knownSkillIds = parsed.data.skills
        ? Array.isArray(parsed.data.skills)
          ? parsed.data.skills
          : parsed.data.skills
              .split(",")
              .map((skill) => skill.trim())
              .filter(Boolean)
        : developerResult.records.map(
            (record) => String(record.skillId)
          );

      /*
       * Get role requirements directly from CognoDB.
       */
      const roleResult = await runCypher<{
        role: any;
        requiredSkillIds: string[];
      }>(
        `
          MATCH (r:Role {id: $roleId})
          OPTIONAL MATCH (r)-[:REQUIRES]->(s:Skill)

          RETURN
            r AS role,
            collect(s.id) AS requiredSkillIds
        `,
        {
          roleId: parsed.data.roleId,
        }
      );

      if (!roleResult.records.length) {
        return sendError(
          res,
          "Target role not found.",
          "NOT_FOUND",
          404
        );
      }

      const roleData = roleResult.records[0];

      const targetRole = roleData.role;

      const requiredSkillIds =
        roleData.requiredSkillIds || [];

      const coveredSkillIds =
        requiredSkillIds.filter((id) =>
          knownSkillIds.includes(String(id))
        );

      const missingSkillIds =
        requiredSkillIds.filter(
          (id) => !knownSkillIds.includes(String(id))
        );

      /*
       * Get complete missing/covered skill data.
       */
      const skillResult = await runCypher<{
        skill: any;
        isMissing: boolean;
      }>(
        `
          MATCH (s:Skill)
          WHERE s.id IN $skillIds

          RETURN
            s AS skill,
            CASE
              WHEN s.id IN $missingSkillIds THEN true
              ELSE false
            END AS isMissing
        `,
        {
          skillIds: requiredSkillIds,
          missingSkillIds,
        }
      );

      const coveredSkills = skillResult.records
        .filter((record) => !record.isMissing)
        .map((record) => record.skill);

      const missingSkills = skillResult.records
        .filter((record) => record.isMissing)
        .map((record) => record.skill);

      /*
       * Find prerequisite learning paths in the graph.
       */
      const learningResult = await runCypher(
        `
          MATCH (source:Skill)
          WHERE source.id IN $knownSkillIds

          MATCH path =
            (source)-[:PREREQUISITE_OF*1..3]->(target:Skill)

          WHERE target.id IN $missingSkillIds

          RETURN
            target,
            [node IN nodes(path) | {
              id: node.id,
              name: node.name,
              type: head(labels(node))
            }] AS pathNodes,
            length(path) AS pathLength
          ORDER BY pathLength
        `,
        {
          knownSkillIds,
          missingSkillIds,
        }
      );

      const learningPaths = learningResult.records.map(
        (record: any) => ({
          targetSkill: record.target,
          steps: record.pathNodes,
          difficulty:
            record.target?.level || "Intermediate",
          estimatedTime:
            record.pathLength >= 3
              ? "3-4 weeks"
              : "1-2 weeks",
          reason:
            "Learning path discovered through CognoDB prerequisite relationships.",
          supportingTechnologies: [],
          recommendedProjects: [],
        })
      );

      const readinessPercentage = Math.round(
        (coveredSkillIds.length /
          Math.max(requiredSkillIds.length, 1)) *
          100
      );

      /*
       * Required relationally awkward graph traversal.
       */
      const relationalResult = await runCypher(
        CYPHER_QUERIES.RELATIONALLY_AWKWARD_QUERY,
        {
          developerId,
          roleId: parsed.data.roleId,
        }
      );

      const result: SkillPathResult = {
        targetRole,
        providedSkills: knownSkillIds,
        coveredSkills,
        missingSkills,
        learningPaths,
        readinessPercentage,
        relationallyAwkwardInsights: {
          reachableTech3HopsCount:
            relationalResult.records.length,
          technologies: relationalResult.records.map(
            (record: any) => ({
              name:
                record.technologyName ||
                record.name ||
                "Unknown",
              distance:
                record.shortestDistance || 2,
              numberOfPaths:
                record.totalPaths || 1,
            })
          ),
          explanation:
            "CognoDB can traverse connected graph relationships directly across multiple hops, making relationship-heavy discovery easier to express than repeated relational joins.",
        },
      };

      return sendSuccess(res, result);
    } catch (error: unknown) {
      console.error("[API] Skill path failed:", error);

      return sendError(
        res,
        "Unable to calculate the skill path from CognoDB.",
        "DATABASE_QUERY_FAILED",
        503
      );
    }
  }
);

/* -------------------------------------------------------------------------- */
/* 11. Required Multi-Hop Traversal                                           */
/* -------------------------------------------------------------------------- */

apiRouter.get(
  "/multi-hop",
  async (req: Request, res: Response) => {
    const developerId =
      typeof req.query.developerId === "string"
        ? req.query.developerId.trim()
        : "dev-alex";

    if (!developerId) {
      return sendError(
        res,
        "Developer ID is required.",
        "INVALID_PARAMS",
        400
      );
    }

    try {
      const {
        records,
        executionTimeMs,
      } = await runCypher(
        CYPHER_QUERIES.TWO_PLUS_HOP_CAREER_TRAVERSAL,
        {
          developerId,
        }
      );

      return sendSuccess(res, {
        developerId,
        traversalPattern:
          "Developer -> KNOWS -> Skill -> PREREQUISITE_OF -> Skill -> REQUIRES <- Role",
        executionTimeMs,
        totalTransitions: records.length,
        results: records,
      });
    } catch (error: unknown) {
      console.error("[API] Multi-hop traversal failed:", error);

      return sendError(
        res,
        "Unable to execute the multi-hop graph traversal.",
        "DATABASE_QUERY_FAILED",
        503
      );
    }
  }
);

/* -------------------------------------------------------------------------- */
/* 12. Relationally Awkward Traversal                                        */
/* -------------------------------------------------------------------------- */

apiRouter.get(
  "/relationally-awkward",
  async (req: Request, res: Response) => {
    const developerId =
      typeof req.query.developerId === "string"
        ? req.query.developerId.trim()
        : "dev-alex";

    const roleId =
      typeof req.query.roleId === "string"
        ? req.query.roleId.trim()
        : "role-react-native";

    try {
      const {
        records,
        executionTimeMs,
      } = await runCypher(
        CYPHER_QUERIES.RELATIONALLY_AWKWARD_QUERY,
        {
          developerId,
          roleId,
        }
      );

      return sendSuccess(res, {
        queryType:
          "Variable-Length Graph Traversal",
        databaseEngine: "CognoDB Bolt Engine",
        executionTimeMs,
        cypher:
          CYPHER_QUERIES.RELATIONALLY_AWKWARD_QUERY.trim(),
        whyGraphExcels:
          "The graph model expresses connected multi-hop relationships directly, which makes variable-depth traversal and relationship discovery easier to model than a collection of relational bridge tables.",
        results: records,
      });
    } catch (error: unknown) {
      console.error(
        "[API] Relationally awkward traversal failed:",
        error
      );

      return sendError(
        res,
        "Unable to execute the graph traversal.",
        "DATABASE_QUERY_FAILED",
        503
      );
    }
  }
);

/* -------------------------------------------------------------------------- */
/* 13. AI Graph Assistant                                                     */
/* -------------------------------------------------------------------------- */

apiRouter.post(
  "/ai/ask",
  async (req: Request, res: Response) => {
    const parsed = AIAskSchema.safeParse(req.body);

    if (!parsed.success) {
      return sendError(
        res,
        "Invalid question format.",
        "INVALID_BODY",
        400
      );
    }

    try {
      const response =
        await graphAssistant.askQuestion(parsed.data);

      return sendSuccess(res, response);
    } catch (error: unknown) {
      console.error(
        "[API] Graph assistant failed:",
        error
      );

      return sendError(
        res,
        "The graph assistant is temporarily unavailable.",
        "AI_ASSISTANT_ERROR",
        503
      );
    }
  }
);

/*
 * IMPORTANT:
 *
 * There is intentionally NO public /seed endpoint here.
 *
 * Database seeding will be handled by:
 *
 *     database/seed.ts
 *
 * and executed explicitly from the development environment.
 */

export default apiRouter;