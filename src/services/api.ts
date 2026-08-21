/**
 * DevGraph - Client API Service
 * Centralized API client communicating with Express backend.
 */

import {
  DeveloperNode,
  SkillNode,
  RoleNode,
  TechnologyNode,
  ProjectNode,
  CompanyNode,
  GraphData,
  SkillRecommendation,
  SkillPathResult,
  AIAskRequest,
  AIAskResponse,
  SystemHealth
} from '../types.js';

const API_BASE = '/api';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const errorJson = await res.json().catch(() => ({}));
    throw new Error(errorJson?.error?.message || `HTTP ${res.status} Error`);
  }
  const json = await res.json();
  return json.data as T;
}

export const api = {
  // System Health
  async getHealth(): Promise<SystemHealth> {
    const res = await fetch(`${API_BASE}/health`);
    return handleResponse<SystemHealth>(res);
  },

  // Developers
  async getDevelopers(): Promise<(DeveloperNode & { knownSkills: SkillNode[] })[]> {
    const res = await fetch(`${API_BASE}/developers`);
    return handleResponse<(DeveloperNode & { knownSkills: SkillNode[] })[]>(res);
  },

  async getDeveloper(id: string): Promise<DeveloperNode & { skills: SkillNode[]; projects: ProjectNode[] }> {
    const res = await fetch(`${API_BASE}/developers/${id}`);
    return handleResponse<DeveloperNode & { skills: SkillNode[]; projects: ProjectNode[] }>(res);
  },

  // Skills
  async getSkills(): Promise<SkillNode[]> {
    const res = await fetch(`${API_BASE}/skills`);
    return handleResponse<SkillNode[]>(res);
  },

  // Roles
  async getRoles(): Promise<RoleNode[]> {
    const res = await fetch(`${API_BASE}/roles`);
    return handleResponse<RoleNode[]>(res);
  },

  async getRole(id: string): Promise<any> {
    const res = await fetch(`${API_BASE}/roles/${id}`);
    return handleResponse<any>(res);
  },

  // Technologies
  async getTechnologies(): Promise<TechnologyNode[]> {
    const res = await fetch(`${API_BASE}/technologies`);
    return handleResponse<TechnologyNode[]>(res);
  },

  async getTechnology(id: string): Promise<any> {
    const res = await fetch(`${API_BASE}/technologies/${id}`);
    return handleResponse<any>(res);
  },

  // Projects & Companies
  async getProjects(): Promise<ProjectNode[]> {
    const res = await fetch(`${API_BASE}/projects`);
    return handleResponse<ProjectNode[]>(res);
  },

  async getCompanies(): Promise<CompanyNode[]> {
    const res = await fetch(`${API_BASE}/companies`);
    return handleResponse<CompanyNode[]>(res);
  },

  // Recommendations
  async getRecommendations(params: {
    developerId?: string;
    roleId?: string;
    skills?: string[];
  }): Promise<SkillRecommendation[]> {
    const query = new URLSearchParams();
    if (params.developerId) query.set('developerId', params.developerId);
    if (params.roleId) query.set('roleId', params.roleId);
    if (params.skills && params.skills.length > 0) query.set('skills', params.skills.join(','));

    const res = await fetch(`${API_BASE}/recommendations?${query.toString()}`);
    return handleResponse<SkillRecommendation[]>(res);
  },

  // Skill Path
  async getSkillPath(params: {
    developerId?: string;
    roleId?: string;
    skills?: string[];
  }): Promise<SkillPathResult> {
    const query = new URLSearchParams();
    if (params.developerId) query.set('developerId', params.developerId);
    if (params.roleId) query.set('roleId', params.roleId);
    if (params.skills && params.skills.length > 0) query.set('skills', params.skills.join(','));

    const res = await fetch(`${API_BASE}/skill-path?${query.toString()}`);
    return handleResponse<SkillPathResult>(res);
  },

  // Interactive Graph
  async getGraph(params?: {
    type?: string;
    search?: string;
    limit?: number;
    centerNode?: string;
  }): Promise<GraphData> {
    const query = new URLSearchParams();
    if (params?.type) query.set('type', params.type);
    if (params?.search) query.set('search', params.search);
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.centerNode) query.set('centerNode', params.centerNode);

    const res = await fetch(`${API_BASE}/graph?${query.toString()}`);
    return handleResponse<GraphData>(res);
  },

  // Multi-Hop Traversal
  async getMultiHop(developerId?: string): Promise<any> {
    const res = await fetch(`${API_BASE}/multi-hop?developerId=${developerId || 'dev-alex'}`);
    return handleResponse<any>(res);
  },

  // Relationally Awkward Traversal
  async getRelationallyAwkward(developerId?: string, roleId?: string): Promise<any> {
    const res = await fetch(
      `${API_BASE}/relationally-awkward?developerId=${developerId || 'dev-alex'}&roleId=${roleId || 'role-react-native'}`
    );
    return handleResponse<any>(res);
  },

  // AI Graph Assistant
  async askAI(req: AIAskRequest): Promise<AIAskResponse> {
    const res = await fetch(`${API_BASE}/ai/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    return handleResponse<AIAskResponse>(res);
  },

  // Seed
  async triggerSeed(): Promise<any> {
    const res = await fetch(`${API_BASE}/seed`, { method: 'POST' });
    return handleResponse<any>(res);
  },
};
