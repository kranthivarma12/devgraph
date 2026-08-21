import React, { useState, useEffect } from "react";

import {
  ArrowRight,
  Sparkles,
  Check,
  Plus,
  Compass,
  Network,
  Activity,
  Layers,
  Briefcase,
  Zap,
  ArrowUpRight,
  TrendingUp,
  Cpu,
  Share2,
  FolderGit2,
} from "lucide-react";

import {
  SkillNode,
  RoleNode,
  DeveloperNode,
  SkillRecommendation,
  TechnologyNode,
  SystemHealth,
} from "../types.js";

import { api } from "../services/api.js";

interface DashboardViewProps {
  onNavigate: (tab: string, context?: any) => void;
  skills: SkillNode[];
  roles: RoleNode[];
  technologies: TechnologyNode[];
  developers: (DeveloperNode & {
    knownSkills: any[];
  })[];
  selectedDeveloper:
    | (DeveloperNode & {
        knownSkills: any[];
      })
    | null;
  health: SystemHealth | null;
}

export const DashboardView: React.FC<
  DashboardViewProps
> = ({
  onNavigate,
  skills,
  roles,
  technologies,
  developers,
  selectedDeveloper,
  health,
}) => {
  const [selectedSkillIds, setSelectedSkillIds] =
    useState<string[]>([
      "skill-async",
      "skill-component-design",
      "skill-state-mgmt",
      "skill-dom",
    ]);

  const [targetRoleId, setTargetRoleId] =
    useState<string>("role-react-native");

  const [recommendations, setRecommendations] =
    useState<SkillRecommendation[]>([]);

  const [isLoadingRecs, setIsLoadingRecs] =
    useState<boolean>(false);

  const [skillSearch, setSkillSearch] =
    useState<string>("");

  useEffect(() => {
    if (
      selectedDeveloper &&
      Array.isArray(selectedDeveloper.knownSkills) &&
      selectedDeveloper.knownSkills.length > 0
    ) {
      setSelectedSkillIds(
        selectedDeveloper.knownSkills
          .filter(
            (skill: any) =>
              skill &&
              typeof skill.id === "string"
          )
          .map((skill: any) => skill.id)
      );
    }
  }, [selectedDeveloper]);

  useEffect(() => {
    fetchRecommendations();
  }, [selectedSkillIds, targetRoleId]);

  const fetchRecommendations = async () => {
    setIsLoadingRecs(true);

    try {
      const recs =
        await api.getRecommendations({
          roleId: targetRoleId,
          skills: selectedSkillIds,
        });

      setRecommendations(
        Array.isArray(recs) ? recs : []
      );
    } catch (err) {
      console.error(
        "Failed to load recommendations:",
        err
      );

      setRecommendations([]);
    } finally {
      setIsLoadingRecs(false);
    }
  };

  const toggleSkill = (skillId: string) => {
    setSelectedSkillIds((current) =>
      current.includes(skillId)
        ? current.filter((id) => id !== skillId)
        : [...current, skillId]
    );
  };

  const safeSkills: SkillNode[] = Array.isArray(skills)
    ? skills.filter(
        (skill): skill is SkillNode =>
          skill !== null &&
          typeof skill === "object" &&
          typeof skill.id === "string" &&
          typeof skill.name === "string"
      )
    : [];

  const filteredAvailableSkills =
    safeSkills.filter((skill) => {
      const search =
        skillSearch.toLowerCase();

      return (
        skill.name
          .toLowerCase()
          .includes(search) ||
        (skill.category || "")
          .toLowerCase()
          .includes(search)
      );
    });

  const safeRoles: RoleNode[] = Array.isArray(
    roles
  )
    ? roles.filter(
        (role): role is RoleNode =>
          role !== null &&
          typeof role === "object" &&
          typeof role.id === "string" &&
          role.id.trim().length > 0
      )
    : [];

  const targetRole: RoleNode | null =
    safeRoles.find(
      (role) => role.id === targetRoleId
    ) ??
    safeRoles[0] ??
    null;

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-slate-800 p-6 sm:p-10 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-950/80 border border-indigo-700/50 text-indigo-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>openCypher Graph Intelligence</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Understand the technology graph behind your career.
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl font-normal leading-relaxed">
            Explore skills, technologies, projects and roles through connected graph data. Discover shortest learning paths powered by CognoDB multi-hop traversals.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              id="cta-explore-paths"
              onClick={() => onNavigate('skill-path', { roleId: targetRoleId, skills: selectedSkillIds })}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all shadow-lg shadow-indigo-600/30 active:scale-95"
            >
              <span>Explore Skill Paths</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              id="cta-open-graph"
              onClick={() => onNavigate('graph-explorer', { centerNode: targetRoleId })}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm transition-all border border-slate-700 active:scale-95"
            >
              <Network className="w-4 h-4 text-cyan-400" />
              <span>Open Graph Explorer</span>
            </button>
          </div>
        </div>

        {/* Telemetry Strip */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-800/80">
          <div>
            <span className="text-xs text-slate-400 font-medium">Graph Entities</span>
            <div className="text-xl font-bold text-white mt-0.5">{health?.nodeCount || 83} Nodes</div>
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium">Relationships</span>
            <div className="text-xl font-bold text-indigo-400 mt-0.5">{health?.relCount || 327} Connected Edges</div>
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium">Index-Free Adjacency</span>
            <div className="text-xl font-bold text-cyan-400 mt-0.5">&lt; 3ms Traversal</div>
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium">Database Engine</span>
            <div className="text-xl font-bold text-emerald-400 mt-0.5 flex items-center gap-1.5">
              <span>CognoDB Bolt</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Interactive Skill & Role Selector Workspace */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Skill & Target Role Selector (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Target Role Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-rose-400" />
                <span>Target Role</span>
              </label>
              <span className="text-xs text-indigo-400 font-medium cursor-pointer hover:underline" onClick={() => onNavigate('roles')}>
                View all ({safeRoles.length})
              </span>
            </div>

            <select
              id="target-role-select"
              value={targetRoleId}
              onChange={(e) => setTargetRoleId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-white font-medium rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
            >
              {safeRoles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} • {r.demandLevel || 'High Demand'}
                </option>
              ))}
            </select>

            {targetRole && (
              <p className="text-xs text-slate-400 leading-relaxed bg-slate-950/60 p-3 rounded-lg border border-slate-800/60">
                {targetRole.description}
              </p>
            )}
          </div>

          {/* Current Skills Selector Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Your Current Skills</span>
              </label>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-900/60 text-indigo-300 border border-indigo-700/50">
                {selectedSkillIds.length} Selected
              </span>
            </div>

            {/* Selected Skills Chips */}
            <div className="flex flex-wrap gap-1.5 min-h-[44px] p-2.5 bg-slate-950 rounded-lg border border-slate-800">
              {selectedSkillIds.length === 0 ? (
                <span className="text-xs text-slate-500 italic">No skills selected yet. Click skills below to add.</span>
              ) : (
                selectedSkillIds.map((sId) => {
                   const s = safeSkills.find(
  (skill) => skill.id === sId
);
                  if (!s) return null;
                  return (
                    <button
                      key={s.id}
                      onClick={() => toggleSkill(s.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-indigo-600/30 text-indigo-200 border border-indigo-500/50 hover:bg-rose-900/40 hover:text-rose-200 hover:border-rose-700/50 transition-colors"
                      title="Click to remove"
                    >
                      <span>{s.name}</span>
                      <span className="text-slate-400 hover:text-white">×</span>
                    </button>
                  );
                })
              )}
            </div>

            {/* Search & Pick from Skills Catalog */}
            <div className="space-y-2">
              <input
                type="text"
                placeholder="Search skills to add..."
                value={skillSearch}
                onChange={(e) => setSkillSearch(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />

              <div className="max-h-44 overflow-y-auto space-y-1 pr-1">
                {filteredAvailableSkills.slice(0, 15).map((skill) => {
                  const isSelected = selectedSkillIds.includes(skill.id);
                  return (
                    <button
                      key={skill.id}
                      onClick={() => toggleSkill(skill.id)}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        isSelected
                          ? 'bg-indigo-950/80 text-indigo-200 border border-indigo-700/50'
                          : 'bg-slate-950/40 text-slate-300 hover:bg-slate-800 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-indigo-400' : 'bg-slate-600'}`} />
                        <span>{skill.name}</span>
                        <span className="text-[10px] text-slate-500">({skill.category})</span>
                      </div>
                      {isSelected ? (
                        <Check className="w-3.5 h-3.5 text-indigo-400" />
                      ) : (
                        <Plus className="w-3.5 h-3.5 text-slate-500" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              id="btn-find-skill-path"
              onClick={() => onNavigate('skill-path', { roleId: targetRoleId, skills: selectedSkillIds })}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-semibold text-xs tracking-wide uppercase transition-all shadow-md shadow-indigo-600/20 active:scale-95 flex items-center justify-center gap-2"
            >
              <Compass className="w-4 h-4" />
              <span>Calculate Graph Skill Path</span>
            </button>
          </div>

        </div>

        {/* Right Column: Dynamic Recommendations & Multi-Hop Path (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  <span>Recommended Next Skills for {targetRole?.name}</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Calculated from shortest openCypher paths & prerequisite chains
                </p>
              </div>

              <button
                onClick={() => onNavigate('skill-path', { roleId: targetRoleId, skills: selectedSkillIds })}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
              >
                <span>Full Path Breakdown</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Recommendations List */}
            {isLoadingRecs ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-400">
                <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-xs font-medium">Traversing CognoDB skill graph...</span>
              </div>
            ) : recommendations.length === 0 ? (
              <div className="py-10 text-center space-y-2 bg-slate-950/40 rounded-xl border border-slate-800/80 p-6">
                <Check className="w-8 h-8 text-emerald-400 mx-auto" />
                <h4 className="text-sm font-semibold text-white">Full Skill Coverage Achieved!</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Your selected skills cover all primary requirements for {targetRole?.name}. Explore advanced technologies or other roles.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recommendations.slice(0, 5).map((rec, index) => (
                  <div
                    key={rec.skillId}
                    className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 hover:border-indigo-500/50 transition-all group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-indigo-950 text-indigo-400 text-xs font-bold flex items-center justify-center border border-indigo-800">
                            {index + 1}
                          </span>
                          <h4 className="font-semibold text-sm text-slate-100 group-hover:text-indigo-300 transition-colors">
                            {rec.skillName}
                          </h4>
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                            {rec.category}
                          </span>
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-800/40">
                            {rec.level}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed pl-7">
                          {rec.reason || 'Core capability required for production deployment.'}
                        </p>
                      </div>

                      {/* Relevance Badge */}
                      <div className="text-right shrink-0">
                        <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-950/80 border border-indigo-700/60 text-indigo-300 text-xs font-bold">
                          <span>{rec.relevanceScore}%</span>
                          <span className="text-[10px] text-slate-400 font-normal">Match</span>
                        </div>
                      </div>
                    </div>

                    {/* Connected Technologies & Path Preview */}
                    {rec.connectedTechnologies?.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-slate-900 flex flex-wrap items-center gap-1.5 pl-7 text-[11px] text-slate-400">
                        <span className="text-slate-500 font-medium">Connected Tech:</span>
                        {rec.connectedTechnologies.map((tech) => (
                          <span key={tech} className="px-1.5 py-0.5 rounded bg-slate-900 text-cyan-300 border border-slate-800">
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Popular Technologies & Ecosystem Quick View */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span>Popular Connected Technologies</span>
              </h3>
              <button
                onClick={() => onNavigate('technologies')}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
              >
                View all ({technologies.length})
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {technologies.slice(0, 8).map((tech) => (
                <div
                  key={tech.id}
                  onClick={() => onNavigate('technologies', { techId: tech.id })}
                  className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 hover:border-cyan-500/50 cursor-pointer transition-all hover:-translate-y-0.5 group"
                >
                  <div className="font-semibold text-xs text-slate-200 group-hover:text-cyan-300 transition-colors">
                    {tech.name}
                  </div>
                  <div className="text-[10px] text-slate-500 truncate mt-0.5">
                    {tech.category}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </section>
    </div>
  );
};
