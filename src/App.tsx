 import React, { useState, useEffect } from "react";

import { Navbar } from "./components/Navbar.js";
import { DashboardView } from "./components/DashboardView.js";
import { SkillPathView } from "./components/SkillPathView.js";
import { GraphExplorerView } from "./components/GraphExplorerView.js";
import { TechnologyDetailsView } from "./components/TechnologyDetailsView.js";
import { RoleDetailsView } from "./components/RoleDetailsView.js";
import { AIAssistantView } from "./components/AIAssistantView.js";
import { CypherLabView } from "./components/CypherLabView.js";

import {
  DeveloperNode,
  SkillNode,
  RoleNode,
  TechnologyNode,
  SystemHealth,
} from "./types.js";

import { api } from "./services/api.js";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [navigationContext, setNavigationContext] = useState<any>({});

  const [health, setHealth] = useState<SystemHealth | null>(null);

  const [developers, setDevelopers] = useState<
    (DeveloperNode & { knownSkills: any[] })[]
  >([]);

  const [selectedDeveloperId, setSelectedDeveloperId] =
    useState<string>("");

  const [skills, setSkills] = useState<SkillNode[]>([]);
  const [roles, setRoles] = useState<RoleNode[]>([]);
  const [technologies, setTechnologies] =
    useState<TechnologyNode[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    loadInitialData();
  }, []);

  /*
   * --------------------------------------------------------------------------
   * Safe array helpers
   * --------------------------------------------------------------------------
   */

  const isValidObject = (value: any): value is Record<string, any> => {
    return (
      value !== null &&
      typeof value === "object" &&
      !Array.isArray(value)
    );
  };

  const cleanNodes = <T extends { id?: unknown }>(
    values: any[]
  ): T[] => {
    if (!Array.isArray(values)) {
      return [];
    }

    const seen = new Set<string>();

    return values.filter((item): item is T => {
      if (!isValidObject(item)) {
        return false;
      }

      if (typeof item.id !== "string") {
        return false;
      }

      const id = item.id.trim();

      if (!id || seen.has(id)) {
        return false;
      }

      seen.add(id);

      return true;
    });
  };

  /*
   * --------------------------------------------------------------------------
   * Initial data loading
   * --------------------------------------------------------------------------
   */

  const loadInitialData = async () => {
    setIsLoading(true);

    try {
      const [
        healthResponse,
        developersResponse,
        skillsResponse,
        rolesResponse,
        technologiesResponse,
      ] = await Promise.all([
        api.getHealth().catch(() => null),
        api.getDevelopers().catch(() => []),
        api.getSkills().catch(() => []),
        api.getRoles().catch(() => []),
        api.getTechnologies().catch(() => []),
      ]);

      /*
       * Health
       */
      if (healthResponse) {
        setHealth(healthResponse);
      }

      /*
       * Developers
       *
       * Removes:
       * - null
       * - undefined
       * - missing IDs
       * - duplicate IDs
       */
      const safeDevelopers =
        cleanNodes<DeveloperNode & { knownSkills: any[] }>(
          developersResponse
        ).map((developer) => ({
          ...developer,
          knownSkills: Array.isArray(developer.knownSkills)
            ? developer.knownSkills.filter(
                (skill: any) =>
                  skill &&
                  typeof skill === "object" &&
                  typeof skill.id === "string"
              )
            : [],
        }));

      setDevelopers(safeDevelopers);

      if (safeDevelopers.length > 0) {
        setSelectedDeveloperId(safeDevelopers[0].id);
      } else {
        setSelectedDeveloperId("");
      }

      /*
       * Skills
       */
      const safeSkills =
        cleanNodes<SkillNode>(skillsResponse);

      setSkills(safeSkills);

      /*
       * Roles
       */
      const safeRoles =
        cleanNodes<RoleNode>(rolesResponse);

      setRoles(safeRoles);

      /*
       * Technologies
       */
      const safeTechnologies =
        cleanNodes<TechnologyNode>(technologiesResponse);

      setTechnologies(safeTechnologies);

      console.log("[DevGraph] Loaded graph data:", {
        developers: safeDevelopers.length,
        skills: safeSkills.length,
        roles: safeRoles.length,
        technologies: safeTechnologies.length,
      });
    } catch (error) {
      console.error(
        "[DevGraph] Initial data load failed:",
        error
      );

      setDevelopers([]);
      setSkills([]);
      setRoles([]);
      setTechnologies([]);
    } finally {
      setIsLoading(false);
    }
  };

  /*
   * --------------------------------------------------------------------------
   * Navigation
   * --------------------------------------------------------------------------
   */

  const handleNavigate = (
    tab: string,
    context?: any
  ) => {
    setActiveTab(tab);

    if (context) {
      setNavigationContext(context);
    }
  };

  /*
   * --------------------------------------------------------------------------
   * Selected developer
   * --------------------------------------------------------------------------
   */

  const selectedDeveloper =
    developers.find(
      (developer) =>
        developer.id === selectedDeveloperId
    ) ??
    developers[0] ??
    null;

  /*
   * --------------------------------------------------------------------------
   * Render
   * --------------------------------------------------------------------------
   */

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased flex flex-col">

      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) =>
          handleNavigate(tab)
        }
        health={health}
        developers={developers}
        selectedDeveloperId={selectedDeveloperId}
        onSelectDeveloper={
          setSelectedDeveloperId
        }
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">

        {isLoading ? (
          <div className="py-32 flex flex-col items-center justify-center gap-4 text-slate-400">

            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />

            <h2 className="text-sm font-semibold text-slate-200">
              Connecting to DevGraph Intelligence Engine...
            </h2>

            <p className="text-xs text-slate-500">
              Loading graph schema and CognoDB node relationships
            </p>

          </div>
        ) : (
          <>
            {activeTab === "dashboard" && (
              <DashboardView
                onNavigate={handleNavigate}
                skills={skills}
                roles={roles}
                technologies={technologies}
                developers={developers}
                selectedDeveloper={selectedDeveloper}
                health={health}
              />
            )}

            {activeTab === "skill-path" && (
              <SkillPathView
                onNavigate={handleNavigate}
                skills={skills}
                roles={roles}
                initialRoleId={
                  navigationContext.roleId
                }
                initialSkills={
                  navigationContext.skills
                }
              />
            )}

            {activeTab === "graph-explorer" && (
              <GraphExplorerView
                onNavigate={handleNavigate}
                initialCenterNode={
                  navigationContext.centerNode
                }
              />
            )}

            {activeTab === "technologies" && (
              <TechnologyDetailsView
                onNavigate={handleNavigate}
                technologies={technologies}
                initialTechId={
                  navigationContext.techId
                }
              />
            )}

            {activeTab === "roles" && (
              <RoleDetailsView
                onNavigate={handleNavigate}
                roles={roles}
                initialRoleId={
                  navigationContext.roleId
                }
              />
            )}

            {activeTab === "ai-assistant" && (
              <AIAssistantView
                onNavigate={handleNavigate}
                roles={roles}
                selectedDeveloper={
                  selectedDeveloper
                }
              />
            )}

            {activeTab === "cypher-lab" && (
              <CypherLabView />
            )}
          </>
        )}

      </main>

      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500">

        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">

          <span>
            DevGraph • Graph-Powered AI Skill Intelligence Platform
          </span>

          <span className="font-mono text-[11px] text-slate-400">
            Powered by CognoDB &amp; openCypher
          </span>

        </div>

      </footer>

    </div>
  );
}