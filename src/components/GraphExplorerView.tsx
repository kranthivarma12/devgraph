import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  Node,
  Edge,
  MarkerType,
  Handle,
  Position,
} from '@xyflow/react';
import {
  Network,
  Search,
  Filter,
  RefreshCw,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  Info,
  ChevronRight,
  Sparkles,
  Layers,
  Briefcase,
  User,
  Zap,
  Code,
  Building,
  Globe,
  ArrowRight
} from 'lucide-react';
import { GraphData, GraphNode, GraphRelationship, NodeLabel } from '../types.js';
import { api } from '../services/api.js';

interface GraphExplorerViewProps {
  onNavigate: (tab: string, context?: any) => void;
  initialCenterNode?: string;
}

// Color palette mapping for Node types
const NODE_THEMES: Record<NodeLabel, { bg: string; border: string; text: string; badge: string; icon: any }> = {
  Developer: { bg: 'bg-indigo-950', border: 'border-indigo-500', text: 'text-indigo-200', badge: 'bg-indigo-900 text-indigo-300', icon: User },
  Skill: { bg: 'bg-emerald-950', border: 'border-emerald-500', text: 'text-emerald-200', badge: 'bg-emerald-900 text-emerald-300', icon: Zap },
  Technology: { bg: 'bg-cyan-950', border: 'border-cyan-500', text: 'text-cyan-200', badge: 'bg-cyan-900 text-cyan-300', icon: Layers },
  Project: { bg: 'bg-amber-950', border: 'border-amber-500', text: 'text-amber-200', badge: 'bg-amber-900 text-amber-300', icon: Code },
  Role: { bg: 'bg-rose-950', border: 'border-rose-500', text: 'text-rose-200', badge: 'bg-rose-900 text-rose-300', icon: Briefcase },
  Company: { bg: 'bg-slate-900', border: 'border-slate-500', text: 'text-slate-200', badge: 'bg-slate-800 text-slate-300', icon: Building },
  Domain: { bg: 'bg-purple-950', border: 'border-purple-500', text: 'text-purple-200', badge: 'bg-purple-900 text-purple-300', icon: Globe },
};

// Custom React Flow Node Component
const CustomGraphNode = ({ data, selected }: { data: any; selected: boolean }) => {
  const theme = NODE_THEMES[data.type as NodeLabel] || NODE_THEMES.Technology;
  const Icon = theme.icon;

  return (
    <div
      className={`px-4 py-3 rounded-xl border-2 shadow-2xl transition-all min-w-[160px] max-w-[220px] ${theme.bg} ${
        selected ? 'border-white ring-4 ring-indigo-500/50 scale-105 z-50' : theme.border
      }`}
    >
      <Handle type="target" position={Position.Top} className="!bg-slate-400 !w-2.5 !h-2.5" />
      
      <div className="flex items-center gap-2 mb-1.5">
        <div className={`p-1 rounded-md ${theme.badge}`}>
          <Icon className="w-3.5 h-3.5" />
        </div>
        <span className={`text-[10px] uppercase font-bold tracking-wider ${theme.text}`}>
          {data.type}
        </span>
      </div>

      <div className="text-xs font-bold text-white truncate">
        {data.label}
      </div>

      {data.properties?.category && (
        <div className="text-[10px] text-slate-400 truncate mt-0.5">
          {data.properties.category}
        </div>
      )}

      {data.properties?.level && (
        <div className="text-[10px] text-slate-400 truncate mt-0.5">
          Level: {data.properties.level}
        </div>
      )}

      <Handle type="source" position={Position.Bottom} className="!bg-slate-400 !w-2.5 !h-2.5" />
    </div>
  );
};

const nodeTypes = {
  custom: CustomGraphNode,
};

export const GraphExplorerView: React.FC<GraphExplorerViewProps> = ({
  onNavigate,
  initialCenterNode,
}) => {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [filterType, setFilterType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [nodeLimit, setNodeLimit] = useState<number>(28);
  const [centerNodeId, setCenterNodeId] = useState<string | undefined>(initialCenterNode);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [graphData, setGraphData] = useState<GraphData | null>(null);

  useEffect(() => {
    fetchGraph();
  }, [filterType, nodeLimit, centerNodeId]);

  const fetchGraph = async () => {
    setIsLoading(true);
    try {
      const data = await api.getGraph({
        type: filterType,
        search: searchQuery,
        limit: nodeLimit,
        centerNode: centerNodeId,
      });
      setGraphData(data);
      layoutGraph(data.nodes, data.relationships);
      if (centerNodeId) {
        const found = data.nodes.find((n) => n.id === centerNodeId);
        if (found) setSelectedNode(found);
      }
    } catch (err) {
      console.error('Failed to load graph:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Convert Graph Nodes & Edges to React Flow layout
  const layoutGraph = (rawNodes: GraphNode[], rawRels: GraphRelationship[]) => {
    // Deterministic circular / cluster layout
    const radius = 280;
    const centerX = 400;
    const centerY = 320;

    const flowNodes: Node[] = rawNodes.map((n, index) => {
      const angle = (index / Math.max(rawNodes.length, 1)) * 2 * Math.PI;
      const x = centerX + radius * Math.cos(angle) + (index % 2 === 0 ? 30 : -30);
      const y = centerY + radius * Math.sin(angle) + (index % 3 === 0 ? 20 : -20);

      return {
        id: n.id,
        type: 'custom',
        position: { x, y },
        data: {
          label: n.label,
          type: n.type,
          properties: n.properties,
        },
      };
    });

    const flowEdges: Edge[] = rawRels.map((r) => ({
      id: r.id,
      source: r.source,
      target: r.target,
      label: r.type,
      type: 'smoothstep',
      animated: r.type === 'REQUIRES' || r.type === 'PREREQUISITE_OF',
      style: {
        stroke: r.type === 'REQUIRES' ? '#f43f5e' : r.type === 'PREREQUISITE_OF' ? '#10b981' : '#6366f1',
        strokeWidth: 2,
      },
      labelStyle: {
        fill: '#cbd5e1',
        fontWeight: 600,
        fontSize: 10,
      },
      labelBgStyle: {
        fill: '#0f172a',
        fillOpacity: 0.9,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: r.type === 'REQUIRES' ? '#f43f5e' : r.type === 'PREREQUISITE_OF' ? '#10b981' : '#6366f1',
      },
    }));

    setNodes(flowNodes);
    setEdges(flowEdges);
  };

  const onNodeClick = useCallback((_: any, node: Node) => {
    if (graphData) {
      const found = graphData.nodes.find((n) => n.id === node.id);
      if (found) setSelectedNode(found);
    }
  }, [graphData]);

  const resetGraph = () => {
    setFilterType('ALL');
    setSearchQuery('');
    setCenterNodeId(undefined);
    setSelectedNode(null);
    setNodeLimit(28);
    fetchGraph();
  };

  const focusNodeInPath = (node: GraphNode) => {
    if (node.type === 'Role') {
      onNavigate('skill-path', { roleId: node.id });
    } else if (node.type === 'Technology') {
      onNavigate('technologies', { techId: node.id });
    } else if (node.type === 'Developer') {
      onNavigate('dashboard', { developerId: node.id });
    }
  };

  const nodeTypesList: { label: string; value: string }[] = [
    { label: 'All Entities', value: 'ALL' },
    { label: 'Developers', value: 'DEVELOPER' },
    { label: 'Skills', value: 'SKILL' },
    { label: 'Technologies', value: 'TECHNOLOGY' },
    { label: 'Projects', value: 'PROJECT' },
    { label: 'Roles', value: 'ROLE' },
    { label: 'Companies', value: 'COMPANY' },
  ];

  // Connected Neighbors for Selected Node Inspector
  const nodeNeighbors = useMemo(() => {
    if (!selectedNode || !graphData) return { incoming: [], outgoing: [] };
    const outgoing = graphData.relationships
      .filter((r) => r.source === selectedNode.id)
      .map((r) => ({
        rel: r.type,
        target: graphData.nodes.find((n) => n.id === r.target),
      }))
      .filter((item) => Boolean(item.target));

    const incoming = graphData.relationships
      .filter((r) => r.target === selectedNode.id)
      .map((r) => ({
        rel: r.type,
        source: graphData.nodes.find((n) => n.id === r.source),
      }))
      .filter((item) => Boolean(item.source));

    return { incoming, outgoing };
  }, [selectedNode, graphData]);

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Left: Title & Filter Pills */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Network className="w-5 h-5 text-indigo-400" />
            <h1 className="text-lg font-bold text-white">Interactive Graph Explorer</h1>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-medium border border-slate-700">
              {nodes.length} nodes • {edges.length} edges
            </span>
          </div>

          {/* Node Type Filter Pills */}
          <div className="flex flex-wrap gap-1.5">
            {nodeTypesList.map((nt) => (
              <button
                key={nt.value}
                onClick={() => setFilterType(nt.value)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  filterType === nt.value
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {nt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Search & Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search graph..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchGraph()}
              className="bg-slate-950 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 w-44"
            />
          </div>

          <button
            onClick={resetGraph}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors"
            title="Reset graph view"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
            <span>Reset</span>
          </button>
        </div>

      </div>

      {/* Main Canvas & Side Inspector Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* React Flow Canvas (8 or 9 cols) */}
        <div className={`transition-all duration-300 ${selectedNode ? 'lg:col-span-8' : 'lg:col-span-12'}`}>
          <div className="h-[620px] w-full rounded-2xl bg-slate-950 border border-slate-800 shadow-2xl relative overflow-hidden">
            {isLoading ? (
              <div className="absolute inset-0 z-30 bg-slate-950/80 backdrop-blur-xs flex flex-col items-center justify-center gap-3 text-slate-400">
                <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-xs font-medium">Fetching openCypher graph data...</span>
              </div>
            ) : nodes.length === 0 ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-400 p-6 text-center">
                <Info className="w-8 h-8 text-slate-500" />
                <span className="text-sm font-semibold text-slate-300">No matching graph nodes found</span>
                <p className="text-xs text-slate-500">Try clearing your search query or selecting 'All Entities'.</p>
                <button
                  onClick={resetGraph}
                  className="mt-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
                >
                  Reset View
                </button>
              </div>
            ) : null}

            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onNodeClick={onNodeClick}
              nodeTypes={nodeTypes}
              fitView
              attributionPosition="bottom-left"
            >
              <Background color="#1e293b" gap={20} size={1.5} />
              <Controls className="!bg-slate-900 !border-slate-700 !text-slate-200 !shadow-lg" />
              <MiniMap
                nodeStrokeColor="#6366f1"
                nodeColor="#1e1b4b"
                className="!bg-slate-900/90 !border-slate-800 rounded-lg overflow-hidden"
              />
            </ReactFlow>

            {/* Quick Legend Overlay */}
            <div className="absolute bottom-4 left-4 z-10 bg-slate-900/90 backdrop-blur-xs border border-slate-800 px-3 py-2 rounded-xl flex flex-wrap items-center gap-2.5 text-[10px] text-slate-300 shadow-lg">
              <span className="font-semibold text-slate-400">Legend:</span>
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-indigo-400" /> Developer</span>
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400" /> Skill</span>
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cyan-400" /> Technology</span>
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400" /> Project</span>
              <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-400" /> Role</span>
            </div>
          </div>
        </div>

        {/* Selected Node Inspector Drawer (4 cols) */}
        {selectedNode && (
          <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-5 h-[620px] overflow-y-auto">
            
            {/* Header */}
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-800">
              <div className="space-y-1">
                <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${NODE_THEMES[selectedNode.type]?.badge || 'bg-slate-800 text-slate-300'}`}>
                  {selectedNode.type}
                </span>
                <h3 className="text-lg font-bold text-white leading-tight">
                  {selectedNode.label}
                </h3>
              </div>

              <button
                onClick={() => setSelectedNode(null)}
                className="text-slate-400 hover:text-white text-sm p-1"
                title="Close inspector"
              >
                ✕
              </button>
            </div>

            {/* Properties List */}
            <div className="space-y-2 bg-slate-950/70 p-3.5 rounded-xl border border-slate-800/80 text-xs">
              <span className="text-[10px] uppercase font-bold text-slate-500">Properties</span>
              {Object.entries(selectedNode.properties || {}).map(([key, value]) => {
                if (key === 'id' || key === 'name') return null;
                return (
                  <div key={key} className="flex items-start justify-between gap-2 py-1 border-b border-slate-900 last:border-0">
                    <span className="text-slate-400 font-medium capitalize">{key}:</span>
                    <span className="text-slate-200 text-right font-mono">{String(value)}</span>
                  </div>
                );
              })}
            </div>

            {/* Outgoing Relationships */}
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center justify-between">
                <span>Outgoing Relationships ({nodeNeighbors.outgoing.length})</span>
              </span>

              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {nodeNeighbors.outgoing.length === 0 ? (
                  <span className="text-xs text-slate-500 italic">No outgoing connections in current view</span>
                ) : (
                  nodeNeighbors.outgoing.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => item.target && setSelectedNode(item.target as GraphNode)}
                      className="p-2 rounded-lg bg-slate-950 border border-slate-800 hover:border-indigo-500/50 cursor-pointer flex items-center justify-between text-xs transition-colors"
                    >
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="text-[10px] text-indigo-400 font-mono font-semibold uppercase">{item.rel}</span>
                        <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
                        <span className="font-semibold text-slate-200 truncate">{item.target?.label}</span>
                      </div>
                      <span className="text-[9px] text-slate-500">{item.target?.type}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Incoming Relationships */}
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center justify-between">
                <span>Incoming Relationships ({nodeNeighbors.incoming.length})</span>
              </span>

              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {nodeNeighbors.incoming.length === 0 ? (
                  <span className="text-xs text-slate-500 italic">No incoming connections in current view</span>
                ) : (
                  nodeNeighbors.incoming.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => item.source && setSelectedNode(item.source as GraphNode)}
                      className="p-2 rounded-lg bg-slate-950 border border-slate-800 hover:border-indigo-500/50 cursor-pointer flex items-center justify-between text-xs transition-colors"
                    >
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="font-semibold text-slate-200 truncate">{item.source?.label}</span>
                        <span className="text-[10px] text-emerald-400 font-mono font-semibold uppercase">[{item.rel}]</span>
                      </div>
                      <span className="text-[9px] text-slate-500">{item.source?.type}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="pt-2 flex flex-col gap-2">
              <button
                onClick={() => setCenterNodeId(selectedNode.id)}
                className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Center & Expand Graph on Node</span>
              </button>

              <button
                onClick={() => focusNodeInPath(selectedNode)}
                className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors flex items-center justify-center gap-2"
              >
                <ChevronRight className="w-3.5 h-3.5" />
                <span>Explore Details & Pathways</span>
              </button>
            </div>

          </div>
        )}

      </div>

    </div>
  );
};
