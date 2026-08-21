/**
 * DevGraph - Parameterized openCypher Query Catalog
 * All queries use strict parameterization to prevent injection and optimize query caching in CognoDB.
 */

export const CYPHER_QUERIES = {
  // Query 1 — Developer skills
  DEVELOPER_SKILLS: `
    MATCH (d:Developer {id: $developerId})-[:KNOWS]->(s:Skill)
    RETURN d.id AS developerId, d.name AS developerName, collect({
      id: s.id,
      name: s.name,
      category: s.category,
      level: s.level,
      description: s.description
    }) AS skills
  `,

  // Query 2 — Role requirements
  ROLE_REQUIREMENTS: `
    MATCH (r:Role {id: $roleId})-[:REQUIRES]->(s:Skill)
    OPTIONAL MATCH (t:Technology)-[:RECOMMENDED_FOR]->(r)
    OPTIONAL MATCH (c:Company)-[:HIRES_FOR]->(r)
    RETURN r.id AS roleId, r.name AS roleName, r.description AS roleDescription,
      collect(DISTINCT {
        id: s.id,
        name: s.name,
        category: s.category,
        level: s.level,
        description: s.description
      }) AS requiredSkills,
      collect(DISTINCT {
        id: t.id,
        name: t.name,
        category: t.category,
        description: t.description
      }) AS recommendedTechnologies,
      collect(DISTINCT {
        id: c.id,
        name: c.name,
        industry: c.industry
      }) AS hiringCompanies
  `,

  // Query 3 — Multi-hop technology discovery (1 to 3 hops variable-length traversal)
  MULTI_HOP_TECH_DISCOVERY: `
    MATCH (d:Developer {id: $developerId})-[:KNOWS]->(s:Skill)
    MATCH path = (s)-[:REQUIRES|PREREQUISITE_OF|RELATED_TO*1..3]-(t:Technology)
    WHERE NOT (d)-[:KNOWS]->(:Skill)<-[:REQUIRES]-(t)
    WITH t, length(path) AS distance, count(DISTINCT path) AS numberOfPaths, collect(DISTINCT s.name) AS sourceSkills
    RETURN t.id AS technologyId, t.name AS technologyName, t.category AS category,
      t.description AS description, min(distance) AS shortestDistance,
      sum(numberOfPaths) AS totalPaths, sourceSkills
    ORDER BY shortestDistance ASC, totalPaths DESC
    LIMIT $limit
  `,

  // Query 4 — Skill recommendations for a target role based on missing skills
  SKILL_RECOMMENDATIONS: `
    MATCH (r:Role {id: $roleId})-[:REQUIRES]->(targetSkill:Skill)
    WHERE NOT targetSkill.id IN $knownSkillIds
    OPTIONAL MATCH path = (known:Skill)-[:PREREQUISITE_OF*1..3]->(targetSkill)
      WHERE known.id IN $knownSkillIds
    OPTIONAL MATCH (tech:Technology)-[:REQUIRES]->(targetSkill)
    OPTIONAL MATCH (proj:Project)-[:USES]->(tech)
    WITH targetSkill,
         count(DISTINCT path) AS directPrereqPaths,
         collect(DISTINCT tech.name) AS connectedTechnologies,
         collect(DISTINCT proj.name) AS relatedProjects,
         min(length(path)) AS shortestPrereqDistance
    RETURN targetSkill.id AS skillId,
           targetSkill.name AS skillName,
           targetSkill.category AS category,
           targetSkill.level AS level,
           targetSkill.description AS description,
           directPrereqPaths,
           connectedTechnologies,
           relatedProjects,
           CASE 
             WHEN directPrereqPaths > 0 THEN 95 - (coalesce(shortestPrereqDistance, 3) * 5)
             WHEN size(connectedTechnologies) > 0 THEN 75
             ELSE 60
           END AS relevanceScore
    ORDER BY relevanceScore DESC, directPrereqPaths DESC
  `,

  // Query 5 — Skill path (Multi-hop path between existing skills and target role requirements)
  SKILL_PATH: `
    MATCH (r:Role {id: $roleId})-[:REQUIRES]->(targetSkill:Skill)
    WHERE NOT targetSkill.id IN $knownSkillIds
    OPTIONAL MATCH path = (known:Skill)-[:PREREQUISITE_OF*1..3]->(targetSkill)
      WHERE known.id IN $knownSkillIds
    OPTIONAL MATCH (tech:Technology)-[:REQUIRES]->(targetSkill)
    OPTIONAL MATCH (proj:Project)-[:USES]->(tech)
    RETURN targetSkill,
           collect(path) AS paths,
           collect(DISTINCT tech) AS technologies,
           collect(DISTINCT proj) AS projects
  `,

  // Query 6 — Related projects using technologies connected to a technology
  RELATED_PROJECTS_BY_TECH: `
    MATCH (t:Technology {id: $techId})
    OPTIONAL MATCH (t)-[:RELATED_TO*0..2]-(relatedTech:Technology)
    MATCH (p:Project)-[:USES]->(relatedTech)
    OPTIONAL MATCH (p)-[:BELONGS_TO]->(dom:Domain)
    RETURN DISTINCT p.id AS projectId, p.name AS projectName, p.description AS projectDescription,
           p.difficulty AS difficulty, dom.name AS domainName,
           collect(DISTINCT relatedTech.name) AS usedTechnologies
    LIMIT $limit
  `,

  // Query 7 — Graph Explorer Query (Nodes and relationships for visual graph)
  GRAPH_EXPLORER: `
    MATCH (n)
    WHERE ($nodeType = 'ALL' OR $nodeType IN labels(n))
      AND ($search = '' OR toLower(n.name) CONTAINS toLower($search))
    WITH n LIMIT $limit
    OPTIONAL MATCH (n)-[r]-(m)
    WHERE ($nodeType = 'ALL' OR $nodeType IN labels(m))
    RETURN collect(DISTINCT n) AS primaryNodes,
           collect(DISTINCT m) AS neighborNodes,
           collect(DISTINCT r) AS relationships
  `,

  // Query 8 — Required 2+ Hop Multi-Hop Traversal Query
  // Pattern: Developer -> KNOWS -> Skill -> PREREQUISITE_OF -> Skill -> REQUIRES <- Role
  TWO_PLUS_HOP_CAREER_TRAVERSAL: `
    MATCH (d:Developer {id: $developerId})-[:KNOWS]->(s1:Skill)
    MATCH (s1)-[:PREREQUISITE_OF]->(s2:Skill)
    MATCH (r:Role)-[:REQUIRES]->(s2)
    WHERE NOT (d)-[:KNOWS]->(s2)
    RETURN DISTINCT d.name AS developerName,
           s1.name AS currentSkill,
           s2.name AS recommendedSkill,
           r.name AS targetRole,
           r.id AS roleId
    ORDER BY targetRole, recommendedSkill
  `,

  // Query 9 — Relationally Awkward Query (Graph Traversal vs Recursive SQL CTE)
  // Demonstrates finding technologies within 3 relationship hops from developer's known skills
  // that also directly connect to the target role via RECOMMENDED_FOR or REQUIRES pathways.
  RELATIONALLY_AWKWARD_QUERY: `
    MATCH (d:Developer {id: $developerId})-[:KNOWS]->(s:Skill)
    MATCH path = (s)-[:REQUIRES|PREREQUISITE_OF|RELATED_TO*1..3]-(t:Technology)
    MATCH (t)-[:RECOMMENDED_FOR]->(r:Role {id: $roleId})
    WITH t, length(path) AS distance, count(path) AS numberOfPaths, collect(DISTINCT s.name) AS bridgeSkills
    RETURN t.id AS technologyId,
           t.name AS technologyName,
           t.category AS category,
           min(distance) AS shortestDistance,
           sum(numberOfPaths) AS totalPaths,
           bridgeSkills
    ORDER BY shortestDistance ASC, totalPaths DESC
  `,

  // Technology Details Query
  TECHNOLOGY_DETAILS: `
    MATCH (t:Technology {id: $techId})
    OPTIONAL MATCH (t)-[:RELATED_TO]-(relTech:Technology)
    OPTIONAL MATCH (t)-[:REQUIRES]->(reqSkill:Skill)
    OPTIONAL MATCH (proj:Project)-[:USES]->(t)
    OPTIONAL MATCH (t)-[:RECOMMENDED_FOR]->(role:Role)
    OPTIONAL MATCH (comp:Company)-[:HIRES_FOR]->(role)
    RETURN t,
           collect(DISTINCT relTech) AS relatedTechnologies,
           collect(DISTINCT reqSkill) AS requiredSkills,
           collect(DISTINCT proj) AS projects,
           collect(DISTINCT role) AS roles,
           collect(DISTINCT comp) AS hiringCompanies
  `,

  // Role Details Query
  ROLE_DETAILS: `
    MATCH (r:Role {id: $roleId})
    OPTIONAL MATCH (r)-[:REQUIRES]->(reqSkill:Skill)
    OPTIONAL MATCH (tech:Technology)-[:RECOMMENDED_FOR]->(r)
    OPTIONAL MATCH (comp:Company)-[:HIRES_FOR]->(r)
    OPTIONAL MATCH (proj:Project)-[:USES]->(tech)
    RETURN r,
           collect(DISTINCT reqSkill) AS requiredSkills,
           collect(DISTINCT tech) AS recommendedTechnologies,
           collect(DISTINCT comp) AS hiringCompanies,
           collect(DISTINCT proj) AS relatedProjects
  `
};
