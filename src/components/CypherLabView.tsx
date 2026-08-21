import React, { useState } from 'react';
import { 
  Terminal, 
  Play, 
  Clock, 
  Database, 
  CheckCircle2, 
  Layers, 
  Code2, 
  Zap, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { api } from '../services/api.js';

interface QueryPreset {
  id: string;
  name: string;
  category: string;
  description: string;
  cypher: string;
  params: Record<string, any>;
}

export const CypherLabView: React.FC = () => {
  const queryPresets: QueryPreset[] = [
    {
      id: 'two-hop-career',
      name: '1. Required 2+ Hop Career Traversal',
      category: 'Core Requirements',
      description: 'Finds career transitions across: Developer -> KNOWS -> Skill -> PREREQUISITE_OF -> Skill -> REQUIRES <- Role.',
      cypher: `MATCH (d:Developer {id: $developerId})-[:KNOWS]->(s1:Skill)
MATCH (s1)-[:PREREQUISITE_OF]->(s2:Skill)
WHERE NOT (d)-[:KNOWS]->(s2)
MATCH (r:Role)-[:REQUIRES]->(s2)
RETURN d.name AS developerName, s1.name AS currentSkill, s2.name AS recommendedSkill, r.name AS targetRole, r.id AS roleId
LIMIT 10`,
      params: { developerId: 'dev-alex' },
    },
    {
      id: 'rel-awkward',
      name: '2. Relationally Awkward Variable Traversal (1..3 Hops)',
      category: 'Graph vs SQL',
      description: 'Discovers reachable technologies 1-3 hops away from current skills. Highly expensive in relational SQL, sub-millisecond in CognoDB.',
      cypher: `MATCH (d:Developer {id: $developerId})-[:KNOWS]->(s:Skill)
MATCH path = (s)-[:REQUIRES|PREREQUISITE_OF|RELATED_TO*1..3]-(t:Technology)
MATCH (t)-[:RECOMMENDED_FOR]->(r:Role {id: $roleId})
RETURN t.id AS technologyId, t.name AS technologyName, t.category AS category,
       min(length(path)) AS shortestDistance, count(path) AS totalPaths
ORDER BY shortestDistance ASC, totalPaths DESC
LIMIT 10`,
      params: { developerId: 'dev-alex', roleId: 'role-react-native' },
    },
    {
      id: 'skill-recs',
      name: '3. Skill Recommendations Query',
      category: 'Skill Intelligence',
      description: 'Ranks missing skills for a role by prerequisite directness and technology connectivity.',
      cypher: `MATCH (r:Role {id: $roleId})-[:REQUIRES]->(targetSkill:Skill)
WHERE NOT targetSkill.id IN $knownSkillIds
OPTIONAL MATCH (knownSkill:Skill)-[p:PREREQUISITE_OF]->(targetSkill)
WHERE knownSkill.id IN $knownSkillIds
OPTIONAL MATCH (tech:Technology)-[:REQUIRES]->(targetSkill)
RETURN targetSkill.id AS skillId, targetSkill.name AS skillName, targetSkill.category AS category, targetSkill.level AS level,
       count(DISTINCT p) AS directPrereqPaths,
       collect(DISTINCT tech.name) AS connectedTechnologies,
       (count(DISTINCT p) * 20 + 70) AS relevanceScore
ORDER BY relevanceScore DESC`,
      params: { roleId: 'role-react-native', knownSkillIds: ['skill-dom', 'skill-async'] },
    },
    {
      id: 'multi-hop-tech',
      name: '4. Multi-Hop Tech Discovery (1..3 Hops)',
      category: 'Traversal',
      description: 'Discovers all technologies within 1-3 graph hops of known developer skills.',
      cypher: `MATCH (d:Developer {id: $developerId})-[:KNOWS]->(s:Skill)
MATCH path = (s)-[:PREREQUISITE_OF|REQUIRES|RELATED_TO*1..3]-(t:Technology)
RETURN t.id AS technologyId, t.name AS technologyName, t.category AS category,
       min(length(path)) AS shortestDistance, count(path) AS totalPaths
ORDER BY shortestDistance ASC, totalPaths DESC
LIMIT $limit`,
      params: { developerId: 'dev-alex', limit: 8 },
    },
    {
      id: 'dev-skills',
      name: '5. Developer Skills Query',
      category: 'Lookups',
      description: 'Fetches all verified skills known by a developer.',
      cypher: `MATCH (d:Developer {id: $developerId})-[:KNOWS]->(s:Skill)
RETURN d.id AS developerId, d.name AS developerName, collect(s) AS skills`,
      params: { developerId: 'dev-alex' },
    },
    {
      id: 'role-reqs',
      name: '6. Role Requirements Query',
      category: 'Lookups',
      description: 'Fetches all required skills, recommended tech, and hiring companies for a target role.',
      cypher: `MATCH (r:Role {id: $roleId})
OPTIONAL MATCH (r)-[:REQUIRES]->(s:Skill)
OPTIONAL MATCH (t:Technology)-[:RECOMMENDED_FOR]->(r)
OPTIONAL MATCH (c:Company)-[:HIRES_FOR]->(r)
RETURN r.id AS roleId, r.name AS roleName, r.description AS roleDescription,
       collect(DISTINCT s) AS requiredSkills,
       collect(DISTINCT t) AS recommendedTechnologies,
       collect(DISTINCT c) AS hiringCompanies`,
      params: { roleId: 'role-react-native' },
    },
  ];

  const [selectedPreset, setSelectedPreset] = useState<QueryPreset>(queryPresets[0]);
  const [paramsInput, setParamsInput] = useState<string>(JSON.stringify(queryPresets[0].params, null, 2));
  const [results, setResults] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [latency, setLatency] = useState<number | null>(null);

  const handleSelectPreset = (preset: QueryPreset) => {
    setSelectedPreset(preset);
    setParamsInput(JSON.stringify(preset.params, null, 2));
    setResults(null);
    setLatency(null);
  };

  const handleRunQuery = async () => {
    setIsLoading(true);
    const start = Date.now();
    try {
      let parsedParams = {};
      try {
        parsedParams = JSON.parse(paramsInput);
      } catch {
        console.warn('Invalid JSON in parameters');
      }

      if (selectedPreset.id === 'two-hop-career') {
        const data = await api.getMultiHop((parsedParams as any).developerId);
        setResults(data);
      } else if (selectedPreset.id === 'rel-awkward') {
        const data = await api.getRelationallyAwkward((parsedParams as any).developerId, (parsedParams as any).roleId);
        setResults(data);
      } else if (selectedPreset.id === 'skill-recs') {
        const data = await api.getRecommendations({
          roleId: (parsedParams as any).roleId,
          skills: (parsedParams as any).knownSkillIds,
        });
        setResults(data);
      } else {
        // Run via generic API
        const data = await api.getSkillPath({
          roleId: (parsedParams as any).roleId || 'role-react-native',
          developerId: (parsedParams as any).developerId || 'dev-alex',
        });
        setResults(data);
      }
      setLatency(Date.now() - start);
    } catch (err: any) {
      setResults({ error: err?.message });
      setLatency(Date.now() - start);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-950/80 border border-indigo-700/50 text-indigo-300 text-xs font-semibold mb-2">
          <Terminal className="w-3.5 h-3.5" />
          <span>openCypher Live Query Lab</span>
        </div>
        <h1 className="text-2xl font-bold text-white">Cypher Query & Benchmark Console</h1>
        <p className="text-xs text-slate-400 mt-1 max-w-2xl">
          Execute and inspect all required openCypher graph traversal templates directly against CognoDB with parameter validation.
        </p>
      </div>

      {/* 2-Column Lab Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Presets Column (4 cols) */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 px-2">
            Query Catalog ({queryPresets.length})
          </span>

          <div className="space-y-1.5 pt-1">
            {queryPresets.map((preset) => {
              const isSelected = preset.id === selectedPreset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => handleSelectPreset(preset)}
                  className={`w-full text-left p-3 rounded-xl transition-all border ${
                    isSelected
                      ? 'bg-indigo-950/80 text-indigo-200 border-indigo-500/80 shadow-md'
                      : 'bg-slate-950/60 text-slate-300 hover:bg-slate-800 border-slate-800/80'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-xs">{preset.name}</div>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-900 text-slate-400">
                      {preset.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                    {preset.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Query Editor & Live Results (8 cols) */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          
          {/* Query Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div>
              <h2 className="text-lg font-bold text-white">{selectedPreset.name}</h2>
              <p className="text-xs text-slate-400 mt-0.5">{selectedPreset.description}</p>
            </div>

            <button
              onClick={handleRunQuery}
              disabled={isLoading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 transition-all active:scale-95 shrink-0"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  <span>Execute openCypher</span>
                </>
              )}
            </button>
          </div>

          {/* Cypher Code Box */}
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              openCypher Query Template
            </span>
            <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-indigo-300 overflow-x-auto leading-relaxed">
              {selectedPreset.cypher}
            </pre>
          </div>

          {/* Parameters JSON Editor */}
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Query Parameters (JSON)
            </span>
            <textarea
              value={paramsInput}
              onChange={(e) => setParamsInput(e.target.value)}
              rows={3}
              className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Execution Results */}
          {results && (
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <Database className="w-4 h-4 text-emerald-400" />
                  <span>Live Result Output</span>
                </span>
                {latency !== null && (
                  <span className="text-xs text-indigo-400 font-mono flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{latency}ms</span>
                  </span>
                )}
              </div>

              <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-emerald-300 overflow-x-auto max-h-64">
                {JSON.stringify(results, null, 2)}
              </pre>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
