 import React from "react";
import {
  Network,
  Compass,
  Route,
  Layers,
  Briefcase,
  Bot,
  Terminal,
  Database,
} from "lucide-react";

import { DeveloperNode, SystemHealth } from "../types.js";

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  health: SystemHealth | null;
  developers: (DeveloperNode & {
    knownSkills: any[];
  })[];
  selectedDeveloperId: string;
  onSelectDeveloper: (devId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  health,
  developers,
  selectedDeveloperId,
  onSelectDeveloper,
}) => {
  const isLiveBolt = health?.status === "connected";

  const navItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: Compass,
    },
    {
      id: "skill-path",
      label: "Skill Paths",
      icon: Route,
    },
    {
      id: "graph-explorer",
      label: "Graph Explorer",
      icon: Network,
    },
    {
      id: "technologies",
      label: "Technologies",
      icon: Layers,
    },
    {
      id: "roles",
      label: "Roles",
      icon: Briefcase,
    },
    {
      id: "ai-assistant",
      label: "Graph Assistant",
      icon: Bot,
    },
    {
      id: "cypher-lab",
      label: "Cypher Lab",
      icon: Terminal,
    },
  ];

  /*
   * Defensive helpers.
   *
   * CognoDB is the source of developer data, so fields such as
   * title may occasionally be missing. Never call .split()
   * directly on an optional database property.
   */
  const getDeveloperTitle = (dev: DeveloperNode): string => {
    const title =
      typeof dev.title === "string"
        ? dev.title.trim()
        : "";

    if (!title) {
      return "Developer";
    }

    return title.split(/\s+/)[0] || "Developer";
  };

  const safeDevelopers = Array.isArray(developers)
    ? developers
    : [];

  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50 text-slate-100 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* ---------------------------------------------------------------- */}
          {/* Logo                                                             */}
          {/* ---------------------------------------------------------------- */}

          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => setActiveTab("dashboard")}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 text-white">
              <Network className="w-6 h-6" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight text-white">
                  DevGraph
                </span>

                <span className="text-[10px] uppercase font-semibold tracking-wider px-1.5 py-0.5 rounded bg-indigo-900/60 text-indigo-300 border border-indigo-700/50">
                  CognoDB
                </span>
              </div>

              <p className="text-xs text-slate-400 font-medium hidden sm:block">
                Skill Intelligence & Technology Graph
              </p>
            </div>
          </div>

          {/* ---------------------------------------------------------------- */}
          {/* Desktop Navigation                                               */}
          {/* ---------------------------------------------------------------- */}

          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  id={`nav-tab-${item.id}`}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/80"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* ---------------------------------------------------------------- */}
          {/* Right Area                                                       */}
          {/* ---------------------------------------------------------------- */}

          <div className="flex items-center gap-3">

            {/* Developer Profile Switcher */}
            <div className="hidden sm:flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs">
              <span className="text-slate-400 font-medium">
                Profile:
              </span>

              <select
                id="dev-profile-select"
                value={selectedDeveloperId || ""}
                onChange={(e) =>
                  onSelectDeveloper(e.target.value)
                }
                className="bg-transparent text-slate-200 font-semibold focus:outline-none cursor-pointer"
              >
                {safeDevelopers.length > 0 ? (
                  safeDevelopers.map((dev) => (
                    <option
                      key={dev.id}
                      value={dev.id}
                      className="bg-slate-900 text-slate-200"
                    >
                      {dev.name || "Developer"} (
                      {getDeveloperTitle(dev)}
                      )
                    </option>
                  ))
                ) : (
                  <option
                    value=""
                    className="bg-slate-900 text-slate-200"
                  >
                    No developers
                  </option>
                )}
              </select>
            </div>

            {/* CognoDB Status */}
            <div
              id="cognodb-health-indicator"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                isLiveBolt
                  ? "bg-emerald-950/60 text-emerald-300 border-emerald-700/60"
                  : "bg-amber-950/60 text-amber-300 border-amber-700/60"
              }`}
              title={
                health?.message ||
                "Database status"
              }
            >
              <Database className="w-3.5 h-3.5" />

              <span className="hidden md:inline">
                {isLiveBolt
                  ? "CognoDB Bolt: Live"
                  : "CognoDB: Unavailable"}
              </span>

              <span className="inline md:hidden">
                {isLiveBolt
                  ? "Bolt Live"
                  : "Graph Ready"}
              </span>

              <span
                className={`w-2 h-2 rounded-full ${
                  isLiveBolt
                    ? "bg-emerald-400 animate-pulse"
                    : "bg-amber-400"
                }`}
              />
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* Mobile Navigation                                                  */}
        {/* ------------------------------------------------------------------ */}

        <div className="lg:hidden flex items-center gap-1 py-2 overflow-x-auto no-scrollbar border-t border-slate-800/80">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs whitespace-nowrap font-medium transition-all ${
                  isActive
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:text-white bg-slate-800/40"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};