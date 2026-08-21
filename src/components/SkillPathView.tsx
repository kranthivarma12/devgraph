import React, { useState, useEffect } from 'react';
import { 
  Route, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  Layers, 
  Briefcase, 
  Network, 
  Sparkles, 
  Clock, 
  TrendingUp, 
  Terminal, 
  ChevronRight,
  FolderGit2,
  ExternalLink,
  Code2
} from 'lucide-react';
import { SkillNode, RoleNode, SkillPathResult } from '../types.js';
import { api } from '../services/api.js';

interface SkillPathViewProps {
  onNavigate: (tab: string, context?: any) => void;
  skills: SkillNode[];
  roles: RoleNode[];
  initialRoleId?: string;
  initialSkills?: string[];
}

export const SkillPathView: React.FC<SkillPathViewProps> = ({
  onNavigate,
  skills,
  roles,
  initialRoleId,
  initialSkills,
}) => {
  const [selectedRoleId, setSelectedRoleId] = useState<string>(initialRoleId || 'role-react-native');
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>(
    initialSkills && initialSkills.length > 0
      ? initialSkills
      : ['skill-dom', 'skill-async', 'skill-component-design']
  );
  const [pathResult, setPathResult] = useState<SkillPathResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeStepTab, setActiveStepTab] = useState<number>(0);

  useEffect(() => {
    fetchSkillPath();
  }, [selectedRoleId, selectedSkillIds]);

  const fetchSkillPath = async () => {
    setIsLoading(true);
    try {
      const data = await api.getSkillPath({
        roleId: selectedRoleId,
        skills: selectedSkillIds,
      });
      setPathResult(data);
    } catch (err) {
      console.error('Failed to compute skill path:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const targetRole = roles.find((r) => r.id === selectedRoleId) || roles[0];

  return (
    <div className="space-y-8 pb-12">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-950/80 border border-indigo-700/50 text-indigo-300 text-xs font-semibold mb-2">
              <Route className="w-3.5 h-3.5" />
              <span>Multi-Hop Graph Path Solver</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Skill Path Explorer
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              Compute deterministic, shortest-path graph traversals from your current skillset to target industry roles in CognoDB.
            </p>
          </div>

          {/* Quick Selectors */}
          <div className="flex flex-wrap items-center gap-3 bg-slate-950 p-2 rounded-xl border border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-medium pl-2">Role:</span>
              <select
                id="skillpath-role-select"
                value={selectedRoleId}
                onChange={(e) => setSelectedRoleId(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-white text-xs font-semibold rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-500"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Readiness Meter */}
        {pathResult && (
          <div className="mt-6 pt-6 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
              <span className="text-xs text-slate-400 font-medium">Role Readiness</span>
              <div className="flex items-center gap-3 mt-1">
                <div className="text-2xl font-extrabold text-white">
                  {pathResult.readinessPercentage}%
                </div>
                <div className="flex-1 bg-slate-800 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-full rounded-full transition-all duration-500"
                    style={{ width: `${pathResult.readinessPercentage}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
              <span className="text-xs text-slate-400 font-medium">Skills Satisfied</span>
              <div className="text-2xl font-extrabold text-emerald-400 mt-1">
                {pathResult.coveredSkills.length} of {pathResult.coveredSkills.length + pathResult.missingSkills.length}
              </div>
            </div>

            <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
              <span className="text-xs text-slate-400 font-medium">Missing Competencies</span>
              <div className="text-2xl font-extrabold text-rose-400 mt-1">
                {pathResult.missingSkills.length} Required
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Path Traversal Results */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
          <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-medium">Executing multi-hop openCypher path traversal...</span>
        </div>
      ) : !pathResult || pathResult.learningPaths.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center space-y-3">
          <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
          <h3 className="text-lg font-bold text-white">You meet all required skills for {targetRole?.name}!</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Your current skillset provides complete prerequisite and direct requirement coverage for this role.
          </p>
          <button
            onClick={() => onNavigate('graph-explorer', { centerNode: selectedRoleId })}
            className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
          >
            <Network className="w-4 h-4" />
            <span>Inspect Role Graph Network</span>
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          
          {/* Section: Learning Paths */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400" />
                <span>Recommended Graph Learning Paths</span>
              </h2>
              <span className="text-xs text-slate-400">
                {pathResult.learningPaths.length} missing skill paths resolved
              </span>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {pathResult.learningPaths.map((path, idx) => (
                <div
                  key={path.targetSkill.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6"
                >
                  {/* Path Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-full bg-indigo-900/80 text-indigo-300 font-bold text-xs flex items-center justify-center border border-indigo-700">
                          {idx + 1}
                        </span>
                        <h3 className="text-base font-bold text-white">
                          Acquire {path.targetSkill.name}
                        </h3>
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                          {path.targetSkill.category}
                        </span>
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-800/40">
                          {path.difficulty}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 pl-8">
                        {path.reason}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pl-8 sm:pl-0">
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300">
                        <Clock className="w-3.5 h-3.5 text-indigo-400" />
                        <span>{path.estimatedTime}</span>
                      </div>

                      <button
                        onClick={() => onNavigate('graph-explorer', { centerNode: path.targetSkill.id })}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-semibold transition-colors"
                      >
                        <Network className="w-3.5 h-3.5" />
                        <span>View in Graph</span>
                      </button>
                    </div>
                  </div>

                  {/* Visual Hop Chain (Current Skill -> Intermediate -> Tech -> Target Skill -> Role) */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Multi-Hop Traversal Chain
                    </span>

                    <div className="flex flex-wrap items-center gap-2 bg-slate-950 p-4 rounded-xl border border-slate-800/80">
                      {path.steps.map((step, sIdx) => {
                        const isLast = sIdx === path.steps.length - 1;
                        return (
                          <React.Fragment key={`${step.id}-${sIdx}`}>
                            <div className="flex flex-col p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs">
                              <span className="text-[10px] font-medium text-slate-400 uppercase">
                                {step.type}
                              </span>
                              <span className="font-bold text-slate-100 mt-0.5">
                                {step.name}
                              </span>
                            </div>

                            {!isLast && (
                              <div className="flex items-center gap-1 text-slate-500 px-1">
                                <span className="text-[10px] uppercase font-mono text-indigo-400 hidden md:inline">
                                  {step.relationshipWithNext || 'CONNECTS'}
                                </span>
                                <ArrowRight className="w-4 h-4 text-indigo-400" />
                              </div>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>

                  {/* Supporting Technologies & Real-World Projects */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    {/* Supporting Tech */}
                    <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/80 space-y-2">
                      <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Connected Technologies</span>
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {path.supportingTechnologies.map((tName) => (
                          <span
                            key={tName}
                            className="px-2 py-1 rounded bg-slate-900 text-cyan-300 text-xs font-medium border border-slate-800"
                          >
                            {tName}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Recommended Projects to Build */}
                    <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/80 space-y-2">
                      <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                        <FolderGit2 className="w-3.5 h-3.5 text-amber-400" />
                        <span>Recommended Practice Projects</span>
                      </span>
                      <div className="space-y-1">
                        {path.recommendedProjects.map((proj) => (
                          <div key={proj.id} className="text-xs text-slate-300 flex items-center justify-between">
                            <span className="font-semibold text-slate-200">{proj.name}</span>
                            <span className="text-[10px] text-slate-500">{proj.difficulty}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          </div>

          {/* Relationally Awkward Traversal Deep Dive Panel */}
          {pathResult.relationallyAwkwardInsights && (
            <div className="bg-gradient-to-br from-slate-900 via-indigo-950/30 to-slate-900 border border-indigo-800/50 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center gap-2 text-indigo-300">
                <Code2 className="w-5 h-5" />
                <h3 className="text-base font-bold text-white">
                  Why CognoDB Graph Traversal Wins Over Relational SQL
                </h3>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {pathResult.relationallyAwkwardInsights.explanation}
              </p>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-300 space-y-2 overflow-x-auto">
                <div className="text-slate-500 text-[11px]">// openCypher 3-Hop Traversal (O(k) Sub-millisecond Execution)</div>
                <div className="text-indigo-300">
                  MATCH (d:Developer &#123;id: $developerId&#125;)-[:KNOWS]-&gt;(s:Skill)<br />
                  MATCH path = (s)-[:REQUIRES|PREREQUISITE_OF|RELATED_TO*1..3]-(t:Technology)<br />
                  MATCH (t)-[:RECOMMENDED_FOR]-&gt;(r:Role &#123;id: $roleId&#125;)<br />
                  RETURN t.name, min(length(path)) AS shortestDistance, count(path) AS totalPaths
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                {pathResult.relationallyAwkwardInsights.technologies.slice(0, 6).map((tech) => (
                  <div key={tech.name} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 text-xs">
                    <div className="font-semibold text-slate-200">{tech.name}</div>
                    <div className="text-[10px] text-indigo-400 mt-0.5">
                      {tech.distance} Hops away • {tech.numberOfPaths} Discovered Paths
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
};
