import React, { useState, useEffect } from 'react';
import { 
  Layers, 
  Search, 
  ArrowRight, 
  Code, 
  Briefcase, 
  Building, 
  Zap, 
  Sparkles, 
  Network,
  ExternalLink
} from 'lucide-react';
import { TechnologyNode } from '../types.js';
import { api } from '../services/api.js';

interface TechnologyDetailsViewProps {
  onNavigate: (tab: string, context?: any) => void;
  technologies: TechnologyNode[];
  initialTechId?: string;
}

export const TechnologyDetailsView: React.FC<TechnologyDetailsViewProps> = ({
  onNavigate,
  technologies,
  initialTechId,
}) => {
  const [selectedTechId, setSelectedTechId] = useState<string>(initialTechId || technologies[0]?.id || 'tech-react');
  const [techDetails, setTechDetails] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [search, setSearch] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  useEffect(() => {
    if (selectedTechId) {
      loadTechDetails(selectedTechId);
    }
  }, [selectedTechId]);

  const loadTechDetails = async (techId: string) => {
    setIsLoading(true);
    try {
      const data = await api.getTechnology(techId);
      setTechDetails(data);
    } catch (err) {
      console.error('Failed to load tech details:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const categories = ['ALL', 'Frontend', 'Backend', 'Mobile', 'Cloud & DevOps', 'Database', 'AI / ML'];

  const filteredTechnologies = technologies.filter((t) => {
    const matchSearch = t.name.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase());
    const matchCategory = categoryFilter === 'ALL' || t.category.toLowerCase().includes(categoryFilter.toLowerCase());
    return matchSearch && matchCategory;
  });

  const selectedTech = technologies.find((t) => t.id === selectedTechId) || technologies[0];

  return (
    <div className="space-y-8 pb-12">
      
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-700/50 text-cyan-300 text-xs font-semibold mb-2">
              <Layers className="w-3.5 h-3.5" />
              <span>Technology Ecosystem Catalog</span>
            </div>
            <h1 className="text-2xl font-bold text-white">Technology Knowledge Graph</h1>
            <p className="text-xs text-slate-400 mt-1">
              Explore interconnected stacks, prerequisite skills, recommended developer roles, and real production projects.
            </p>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search technologies..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-lg pl-8 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 w-64"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-slate-800">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                categoryFilter === cat
                  ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid: List (4 cols) & Detail View (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Tech Selector List (4 cols) */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-2 max-h-[700px] overflow-y-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 px-2">
            Technologies ({filteredTechnologies.length})
          </span>

          <div className="space-y-1.5 pt-1">
            {filteredTechnologies.map((t) => {
              const isSelected = t.id === selectedTechId;
              return (
                <button
                  key={t.id}
                  onClick={() => setSelectedTechId(t.id)}
                  className={`w-full text-left p-3 rounded-xl transition-all border ${
                    isSelected
                      ? 'bg-cyan-950/80 text-cyan-200 border-cyan-500/80 shadow-md'
                      : 'bg-slate-950/60 text-slate-300 hover:bg-slate-800 border-slate-800/80'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-xs">{t.name}</div>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 text-slate-400">
                      {t.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate mt-1">
                    {t.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Technology Deep Dive (8 cols) */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          {isLoading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
              <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-xs font-medium">Resolving technology graph relationships...</span>
            </div>
          ) : selectedTech ? (
            <div className="space-y-6">
              
              {/* Top Banner */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-2xl font-bold text-white">{selectedTech.name}</h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800 text-xs font-semibold">
                      {selectedTech.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1 max-w-xl">
                    {selectedTech.description}
                  </p>
                </div>

                <button
                  onClick={() => onNavigate('graph-explorer', { centerNode: selectedTech.id })}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition-all self-start sm:self-auto"
                >
                  <Network className="w-4 h-4" />
                  <span>Inspect in Graph</span>
                </button>
              </div>

              {/* Required Skills to Master */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-emerald-400" />
                  <span>Prerequisite Skills (KNOWS / REQUIRES)</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(techDetails?.requiredSkills || []).map((skill: any) => (
                    <div key={skill.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-100">{skill.name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-800/40">
                          {skill.level}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-snug">
                        {skill.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Related Technologies (1-Hop Peer Graph) */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-cyan-400" />
                  <span>Connected / Related Technologies (RELATED_TO)</span>
                </h3>

                <div className="flex flex-wrap gap-2">
                  {(techDetails?.relatedTechnologies || []).map((relTech: any) => (
                    <button
                      key={relTech.id}
                      onClick={() => setSelectedTechId(relTech.id)}
                      className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-cyan-300 text-xs font-medium transition-colors"
                    >
                      {relTech.name} ({relTech.category})
                    </button>
                  ))}
                </div>
              </div>

              {/* Target Roles & Hiring Companies */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                
                {/* Roles */}
                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-2">
                  <span className="text-xs font-bold text-slate-300 flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-rose-400" />
                    <span>Recommended For Roles</span>
                  </span>
                  <div className="space-y-1.5">
                    {(techDetails?.roles || []).map((role: any) => (
                      <div
                        key={role.id}
                        onClick={() => onNavigate('roles', { roleId: role.id })}
                        className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-rose-500/50 cursor-pointer flex items-center justify-between text-xs transition-colors"
                      >
                        <span className="font-semibold text-slate-200">{role.name}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Projects */}
                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-2">
                  <span className="text-xs font-bold text-slate-300 flex items-center gap-2">
                    <Code className="w-4 h-4 text-amber-400" />
                    <span>Real-World Projects (USES)</span>
                  </span>
                  <div className="space-y-1.5">
                    {(techDetails?.projects || []).map((proj: any) => (
                      <div key={proj.id} className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-xs">
                        <div className="font-semibold text-slate-200">{proj.name}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5 truncate">{proj.description}</div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          ) : null}
        </div>

      </div>

    </div>
  );
};
