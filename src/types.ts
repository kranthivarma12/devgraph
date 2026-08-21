/**
 * DevGraph - Core Type Definitions
 * Graph Data Model for Skills, Technologies, Roles, Developers, Projects, Companies, Domains
 */

export type NodeLabel = 
  | 'Developer' 
  | 'Skill' 
  | 'Technology' 
  | 'Project' 
  | 'Role' 
  | 'Company' 
  | 'Domain';

export type RelationshipType = 
  | 'KNOWS'
  | 'BUILT'
  | 'USES'
  | 'RELATED_TO'
  | 'REQUIRES'
  | 'PREREQUISITE_OF'
  | 'RECOMMENDED_FOR'
  | 'HIRES_FOR'
  | 'BELONGS_TO'
  | 'WORKED_AT';

export interface DeveloperNode {
  id: string;
  name: string;
  title: string;
  experienceYears: number;
  avatar?: string;
  bio?: string;
}

export interface SkillNode {
  id: string;
  name: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  description?: string;
}

export interface TechnologyNode {
  id: string;
  name: string;
  category: string;
  description: string;
  website?: string;
}

export interface ProjectNode {
  id: string;
  name: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface RoleNode {
  id: string;
  name: string;
  description: string;
  salaryRange?: string;
  demandLevel?: string;
}

export interface CompanyNode {
  id: string;
  name: string;
  industry: string;
  headquarters?: string;
}

export interface DomainNode {
  id: string;
  name: string;
  description: string;
}

export type GraphNodeData = 
  | DeveloperNode 
  | SkillNode 
  | TechnologyNode 
  | ProjectNode 
  | RoleNode 
  | CompanyNode 
  | DomainNode;

export interface GraphNode {
  id: string;
  label: string;
  type: NodeLabel;
  properties: Record<string, any>;
}

export interface GraphRelationship {
  id: string;
  source: string;
  target: string;
  type: RelationshipType;
  properties?: Record<string, any>;
}

export interface GraphData {
  nodes: GraphNode[];
  relationships: GraphRelationship[];
  stats?: {
    totalNodes: number;
    totalRelationships: number;
    executionTimeMs?: number;
    query?: string;
  };
}

export interface SkillRecommendation {
  skillId: string;
  skillName: string;
  category: string;
  level: string;
  relevanceScore: number; // 0 - 100
  numberOfPaths: number;
  reason: string;
  connectedTechnologies: string[];
  relatedProjects: string[];
  pathHops: {
    from: string;
    fromType: NodeLabel;
    relationship: RelationshipType;
    to: string;
    toType: NodeLabel;
  }[];
}

export interface SkillPathStep {
  id: string;
  name: string;
  type: NodeLabel;
  relationshipWithNext?: RelationshipType;
  description?: string;
}

export interface SkillPathResult {
  targetRole: RoleNode;
  providedSkills: string[];
  coveredSkills: SkillNode[];
  missingSkills: SkillNode[];
  learningPaths: {
    targetSkill: SkillNode;
    steps: SkillPathStep[];
    difficulty: string;
    estimatedTime: string;
    reason: string;
    supportingTechnologies: string[];
    recommendedProjects: ProjectNode[];
  }[];
  readinessPercentage: number;
  relationallyAwkwardInsights: {
    reachableTech3HopsCount: number;
    technologies: {
      name: string;
      distance: number;
      numberOfPaths: number;
    }[];
    explanation: string;
  };
}

export interface AIAskRequest {
  question: string;
  developerId?: string;
  roleId?: string;
  skills?: string[];
}

export interface AIAskResponse {
  answer: string;
  intent: string;
  executedCypher: string;
  cypherParameters: Record<string, any>;
  graphContext: {
    nodesCount: number;
    relationshipsCount: number;
    summary: string;
    rawResultsSample: any[];
  };
  graphData?: GraphData;
  isAiGenerated: boolean;
  provider: string;
  latencyMs: number;
}

export interface SystemHealth {
  status: 'connected' | 'fallback' | 'error';
  database: string;
  uri: string;
  latencyMs: number;
  nodeCount: number;
  relCount: number;
  aiProviderConfigured: boolean;
  aiProvider: string;
  message?: string;
}
