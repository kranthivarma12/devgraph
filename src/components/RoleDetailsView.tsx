import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  ArrowRight, 
  Zap, 
  Layers, 
  Building, 
  FolderGit2, 
  Compass, 
  Network, 
  TrendingUp,
  Award
} from 'lucide-react';
import { RoleNode } from '../types.js';
import { api } from '../services/api.js';

interface RoleDetailsViewProps {
  onNavigate: (tab: string, context?: any) => void;
  roles: RoleNode[];
  initialRoleId?: string;
}

export const RoleDetailsView: React.FC<RoleDetailsViewProps> = ({
  onNavigate,
  roles,
  initialRoleId,
}) => {
  const [selectedRoleId, setSelectedRoleId] = useState<string>(initialRoleId || roles[0]?.id || 'role-react-native');
  const [roleDetails, setRoleDetails] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    if (selectedRoleId) {
      loadRole(selectedRoleId);
    }
  }, [selectedRoleId]);

  const loadRole = async (roleId: string) => {
    setIsLoading(true);
    try {
      const data = await api.getRole(roleId);
      setRoleDetails(data);
    } catch (err) {
      console.error('Failed to load role details:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const selectedRole = roles.find((r) => r.id === selectedRoleId) || roles[0];

  return (
    <div className="space-y-8 pb-12">
      
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-950/80 border border-rose-700/50 text-rose-300 text-xs font-semibold mb-2">
          <Briefcase className="w-3.5 h-3.5" />
          <span>Industry Career Tracks</span>
        </div>
        <h1 className="text-2xl font-bold text-white">Target Roles & Competency Profiles</h1>
        <p className="text-xs text-slate-400 mt-1 max-w-2xl">
          Analyze graph requirements, hiring companies, core stacks, and build automated skill roadmaps for high-demand engineering positions.
        </p>

        {/* Roles Carousel Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-800">
          {roles.map((r) => {
            const isSelected = r.id === selectedRoleId;
            return (
              <button
                key={r.id}
                onClick={() => setSelectedRoleId(r.id)}
                className={`text-left p-3 rounded-xl transition-all border ${
                  isSelected
                    ? 'bg-rose-950/80 text-rose-200 border-rose-500/80 shadow-lg shadow-rose-950/50'
                    : 'bg-slate-950/60 text-slate-300 hover:bg-slate-800 border-slate-800/80'
                }`}
              >
                <div className="font-bold text-xs">{r.name}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">{r.demandLevel || 'High Demand'}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Role Profile */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
          <div className="w-8 h-8 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-medium">Resolving role graph requirements...</span>
        </div>
      ) : selectedRole ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl space-y-8">
          
          {/* Role Header Banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-extrabold text-white">{selectedRole.name}</h2>
                <span className="px-3 py-1 rounded-full bg-rose-950 text-rose-300 border border-rose-800 text-xs font-semibold">
                  {selectedRole.demandLevel || 'Top Priority'}
                </span>
              </div>
              <p className="text-sm text-slate-300 max-w-2xl mt-1">
                {selectedRole.description}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => onNavigate('skill-path', { roleId: selectedRole.id })}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all shadow-md active:scale-95"
              >
                <Compass className="w-4 h-4" />
                <span>Calculate My Skill Path</span>
              </button>

              <button
                onClick={() => onNavigate('graph-explorer', { centerNode: selectedRole.id })}
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                title="Inspect in graph"
              >
                <Network className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 2-Column Grid: Required Skills & Recommended Stacks */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Required Skills */}
            <div className="bg-slate-950/60 p-5 rounded-xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-emerald-400" />
                  <span>Mandatory Competencies (REQUIRES)</span>
                </h3>
                <span className="text-xs text-slate-500 font-medium">
                  {(roleDetails?.requiredSkills || []).length} Skills
                </span>
              </div>

              <div className="space-y-2">
                {(roleDetails?.requiredSkills || []).map((skill: any) => (
                  <div key={skill.id} className="p-3 rounded-lg bg-slate-900 border border-slate-800/80 flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-bold text-xs text-slate-200">{skill.name}</div>
                      <div className="text-[11px] text-slate-400">{skill.description}</div>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/50 shrink-0">
                      {skill.level}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended Technologies */}
            <div className="bg-slate-950/60 p-5 rounded-xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-cyan-400" />
                  <span>Recommended Technology Stacks</span>
                </h3>
                <span className="text-xs text-slate-500 font-medium">
                  {(roleDetails?.recommendedTechnologies || []).length} Technologies
                </span>
              </div>

              <div className="space-y-2">
                {(roleDetails?.recommendedTechnologies || []).map((tech: any) => (
                  <div
                    key={tech.id}
                    onClick={() => onNavigate('technologies', { techId: tech.id })}
                    className="p-3 rounded-lg bg-slate-900 border border-slate-800/80 hover:border-cyan-500/50 cursor-pointer flex items-center justify-between transition-colors"
                  >
                    <div>
                      <div className="font-bold text-xs text-slate-200">{tech.name}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{tech.category}</div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Hiring Companies */}
          <div className="bg-slate-950/60 p-5 rounded-xl border border-slate-800 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Building className="w-4 h-4 text-slate-400" />
              <span>Companies Actively Hiring (HIRES_FOR)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(roleDetails?.hiringCompanies || []).map((company: any) => (
                <div key={company.id} className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs">
                  <div className="font-bold text-slate-200">{company.name}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{company.industry} • {company.location}</div>
                </div>
              ))}
            </div>
          </div>

        </div>
      ) : null}

    </div>
  );
};
