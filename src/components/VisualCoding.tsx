import React, { useState, useRef, useEffect } from "react";
import { Play, RotateCcw, Plus, Trash2, Cpu, Cable, Sliders, CheckSquare, Sparkles } from "lucide-react";
import { CodingNode, CodingConnection } from "../types";

interface VisualCodingProps {
  onExecuteCommand: (cmdText: string) => void;
}

const DEFAULT_NODES: CodingNode[] = [
  { 
    id: "node_1", 
    type: "sensor", 
    label: "Voice Biometric Streamer", 
    description: "Captures 16kHz vocal telemetry & frames", 
    x: 40, 
    y: 60,
    config: { sample_rate: "16000", mime_type: "audio/pcm" } 
  },
  { 
    id: "node_2", 
    type: "trigger", 
    label: "Vocal Trigger Detector", 
    description: "Detects hotwords 'Friday' or 'Listen'", 
    x: 40, 
    y: 200,
    config: { hotwords: "Friday, Listen", sensitivity: "0.85" } 
  },
  { 
    id: "node_3", 
    type: "parser", 
    label: "Neural Command Parser", 
    description: "Translates intent to cyber directives", 
    x: 280, 
    y: 130,
    config: { model: "gemini-3.1-flash", temp: "0.4" } 
  },
  { 
    id: "node_4", 
    type: "action", 
    label: "Launcher Dispatcher", 
    description: "Triggers browsers or dials numbers", 
    x: 520, 
    y: 60,
    config: { default_url: "https://github.com", allow_popups: "true" } 
  },
  { 
    id: "node_5", 
    type: "generator", 
    label: "Sarky Retort Generator", 
    description: "Synthesizes vocal responses", 
    x: 520, 
    y: 210,
    config: { voice: "Kore", drama_ratio: "0.9" } 
  }
];

const DEFAULT_CONNECTIONS: CodingConnection[] = [
  { fromId: "node_1", toId: "node_3" },
  { fromId: "node_2", toId: "node_3" },
  { fromId: "node_3", toId: "node_4" },
  { fromId: "node_3", toId: "node_5" }
];

export default function VisualCoding({ onExecuteCommand }: VisualCodingProps) {
  const [nodes, setNodes] = useState<CodingNode[]>(() => {
    const saved = localStorage.getItem("friday_visual_nodes") || localStorage.getItem("zoya_visual_nodes");
    return saved ? JSON.parse(saved) : DEFAULT_NODES;
  });

  const [connections, setConnections] = useState<CodingConnection[]>(() => {
    const saved = localStorage.getItem("friday_visual_connections") || localStorage.getItem("zoya_visual_connections");
    return saved ? JSON.parse(saved) : DEFAULT_CONNECTIONS;
  });

  useEffect(() => {
    localStorage.setItem("friday_visual_nodes", JSON.stringify(nodes));
  }, [nodes]);

  useEffect(() => {
    localStorage.setItem("friday_visual_connections", JSON.stringify(connections));
  }, [connections]);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [activeSimulationNode, setActiveSimulationNode] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simLog, setSimLog] = useState<string[]>([]);
  
  // Dragging state helpers
  const [draggingNode, setDraggingNode] = useState<string | null>(null);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const handleNodeMouseDown = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    setSelectedNodeId(nodeId);
    setDraggingNode(nodeId);
    
    const node = nodes.find(n => n.id === nodeId);
    if (node && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      // Mouse coordinate relative to the grid container, subtract node's current pos to get drag offset
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      dragOffsetRef.current = {
        x: mouseX - node.x,
        y: mouseY - node.y
      };
    }
  };

  const handleContainerMouseMove = (e: React.MouseEvent) => {
    if (!draggingNode || !containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    let newX = Math.round(mouseX - dragOffsetRef.current.x);
    let newY = Math.round(mouseY - dragOffsetRef.current.y);

    // Grid Boundaries
    newX = Math.max(10, Math.min(newX, rect.width - 180));
    newY = Math.max(10, Math.min(newY, rect.height - 100));

    setNodes(prev => prev.map(n => n.id === draggingNode ? { ...n, x: newX, y: newY } : n));
  };

  const handleContainerMouseUp = () => {
    setDraggingNode(null);
  };

  // Node Editing
  const selectedNode = nodes.find(n => n.id === selectedNodeId);

  const handleConfigChange = (key: string, val: string) => {
    if (!selectedNodeId) return;
    setNodes(prev => prev.map(n => {
      if (n.id === selectedNodeId) {
        return {
          ...n,
          config: {
            ...n.config,
            [key]: val
          }
        };
      }
      return n;
    }));
  };

  // Add custom node
  const handleAddNewNode = () => {
    const id = "custom_" + Date.now();
    const newNode: CodingNode = {
      id,
      type: "action",
      label: "Custom Action Node",
      description: "Dispatch custom command string",
      x: 200 + Math.floor(Math.random() * 80),
      y: 100 + Math.floor(Math.random() * 80),
      config: { trigger_phrase: "open netflix", delay_ms: "500" }
    };
    setNodes(prev => [...prev, newNode]);
    setSelectedNodeId(id);
    setConnections(prev => [...prev, { fromId: "node_3", toId: id }]);
  };

  // Delete Node
  const handleDeleteNode = (id: string) => {
    if (id.startsWith("node_")) {
      alert("Standard base pipelines cannot be deleted! Delete custom actions only.");
      return;
    }
    setNodes(prev => prev.filter(n => n.id !== id));
    setConnections(prev => prev.filter(c => c.fromId !== id && c.toId !== id));
    if (selectedNodeId === id) setSelectedNodeId(null);
  };

  // Logic pipeline simulation flow
  const runSimulation = async () => {
    if (isSimulating) return;
    setIsSimulating(true);
    setSimLog([]);

    const steps = [
      { id: "node_1", log: "🎚️ Capturing raw live audio stream (PCM16 chunks synchronized...)" },
      { id: "node_2", log: "🎙️ Checking microphone inputs for cyber hotword trigger matching..." },
      { id: "node_3", log: "🧠 Passing telemetry content to Gemini-neural processors..." },
      { id: "node_4", log: "🚀 Triggering launched browsers or system applications..." },
      { id: "node_5", log: "🗣️ Synthesizing vocal replies via Kore engine..." }
    ];

    for (const step of steps) {
      if (!nodes.some(n => n.id === step.id)) continue;
      setActiveSimulationNode(step.id);
      setSimLog(prev => [...prev, step.log]);
      await new Promise(resolve => setTimeout(resolve, 900));
    }

    // Now look for optional custom nodes
    const customs = nodes.filter(n => n.id.startsWith("custom_"));
    for (const node of customs) {
      setActiveSimulationNode(node.id);
      const text = node.config.trigger_phrase || "open chrome";
      setSimLog(prev => [...prev, `⚡ Triggering customized pipeline action: "${text}"`]);
      await new Promise(resolve => setTimeout(resolve, 1000));
      onExecuteCommand(text);
    }

    setActiveSimulationNode(null);
    setIsSimulating(false);
    setSimLog(prev => [...prev, "🏆 Core Logic Flow executed successfully!"]);
  };

  const resetPipeline = () => {
    setNodes(DEFAULT_NODES);
    setConnections(DEFAULT_CONNECTIONS);
    setSelectedNodeId(null);
    setActiveSimulationNode(null);
    setSimLog([]);
  };

  return (
    <div className="flex flex-col h-full bg-[#03070a] border border-white/5 rounded-3xl overflow-hidden font-sans">
      
      {/* Header controls deck */}
      <div className="flex justify-between items-center p-4 bg-black/40 border-b border-white/5 shrink-0">
        <div className="flex items-center gap-2">
          <Cable className="text-cyan-400 size-4 animate-pulse" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">Logic Weaver Framework</span>
          <span className="text-[9px] font-mono border border-cyan-500/20 px-1 text-cyan-300 rounded">v0.9-BETA</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={runSimulation}
            disabled={isSimulating}
            className="flex items-center gap-1.5 px-3 py-1 bg-cyan-500 hover:bg-cyan-600 font-mono text-[10px] text-black font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer disabled:opacity-40"
          >
            <Play size={10} />
            {isSimulating ? "SIMULATING" : "RUN MODEL"}
          </button>
          <button
            onClick={resetPipeline}
            disabled={isSimulating}
            className="p-1 px-2.5 bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 rounded-lg transition-colors cursor-pointer text-[10px] font-mono"
            title="Reset Logic Tree"
          >
            <RotateCcw size={11} />
          </button>
          <button
            onClick={handleAddNewNode}
            disabled={isSimulating}
            className="flex items-center gap-1.5 px-3 py-1 bg-violet-600 hover:bg-violet-700 font-mono text-[10px] text-white font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
          >
            <Plus size={10} />
            ADD DECK
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row relative min-h-0 overflow-hidden">
        
        {/* Graph Editor Stage */}
        <div 
          ref={containerRef}
          onMouseMove={handleContainerMouseMove}
          onMouseUp={handleContainerMouseUp}
          onMouseLeave={handleContainerMouseUp}
          className="flex-1 relative bg-[#040810] h-[340px] md:h-full overflow-hidden select-none cursor-grab active:cursor-grabbing border-b md:border-b-0 md:border-r border-white/5"
          style={{
            backgroundImage: "radial-gradient(rgba(34, 211, 238, 0.1) 1px, transparent 1px)",
            backgroundSize: "20px 20px"
          }}
        >
          {/* Dynamic SVG Connections Layer */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
            <defs>
              <linearGradient id="glowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="50%" stopColor="#cd75f6" />
                <stop offset="100%" stopColor="#ec4899" />
              </linearGradient>
            </defs>
            {connections.map((c, idx) => {
              const fromN = nodes.find(n => n.id === c.fromId);
              const toN = nodes.find(n => n.id === c.toId);
              if (!fromN || !toN) return null;

              // Node dimensions are approx 160px width, 70px height
              const startX = fromN.x + 160;
              const startY = fromN.y + 35;
              const endX = toN.x;
              const endY = toN.y + 35;

              // Quadratic curve control coordinates
              const cx1 = startX + 60;
              const cy1 = startY;
              const cx2 = endX - 60;
              const cy2 = endY;

              const isConnectedToSimulation = 
                activeSimulationNode === c.fromId || activeSimulationNode === c.toId;

              return (
                <g key={idx}>
                  {/* Outer glowing path */}
                  <path 
                    d={`M ${startX} ${startY} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${endX} ${endY}`}
                    fill="none" 
                    stroke={isConnectedToSimulation ? "url(#glowGrad)" : "rgba(255, 255, 255, 0.08)"}
                    strokeWidth={isConnectedToSimulation ? 3 : 1.5}
                    className="transition-all duration-300"
                  />
                  {/* Dynamic pulse particle traveling on simulated pathways */}
                  {isConnectedToSimulation && (
                    <circle r="4" fill="#00f3ff">
                      <animateMotion 
                        path={`M ${startX} ${startY} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${endX} ${endY}`} 
                        dur="1.2s" 
                        repeatCount="indefinite" 
                      />
                    </circle>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Interactive node cards */}
          {nodes.map((node) => {
            const isSelected = selectedNodeId === node.id;
            const isSimActive = activeSimulationNode === node.id;

            return (
              <div
                key={node.id}
                onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
                className={`
                  absolute p-3 rounded-xl border w-[170px] z-10 select-none transition-shadow
                  ${isSimActive 
                    ? "bg-cyan-950/40 border-cyan-400/80 shadow-[0_0_15px_rgba(34,211,238,0.4)]" 
                    : isSelected
                      ? "bg-violet-950/20 border-violet-500 shadow-[0_0_12px_rgba(139,92,246,0.3)]" 
                      : "bg-[#060c14]/90 border-white/5 hover:border-white/15"
                  }
                `}
                style={{ left: node.x, top: node.y }}
              >
                <div className="flex items-center justify-between pointer-events-none mb-1">
                  <span className={`text-[8px] font-mono tracking-widest font-bold uppercase ${
                    node.type === "sensor" ? "text-blue-400" :
                    node.type === "trigger" ? "text-amber-400" :
                    node.type === "parser" ? "text-violet-400" :
                    node.type === "action" ? "text-emerald-400" : "text-pink-400"
                  }`}>
                    {node.type}
                  </span>
                  
                  {isSimActive && (
                    <Sparkles className="size-3 text-cyan-300 animate-spin" />
                  )}
                </div>
                <h3 className="text-[10px] font-bold font-mono text-white truncate pointer-events-none">{node.label}</h3>
                <p className="text-[8px] text-white/50 leading-tight font-serif mt-0.5 line-clamp-2 pointer-events-none">{node.description}</p>
                
                {/* Simulated outputs */}
                <div className="flex justify-between items-center mt-2 pt-1 border-t border-white/5 text-[7px] font-mono text-white/30 pointer-events-none">
                  <span>INPUT</span>
                  <span>OUTPUT</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Node Properties Config Section */}
        <div className="w-full md:w-60 bg-black/30 backdrop-blur-md p-4 flex flex-col justify-between shrink-0 h-[220px] md:h-full border-t md:border-t-0 border-white/5">
          <div className="flex-1 overflow-y-auto scrollbar-hide space-y-4">
            {selectedNode ? (
              <div>
                <h4 className="text-[10px] font-mono font-bold text-violet-400 uppercase tracking-widest mb-3 flex items-center justify-between">
                  <span className="flex items-center gap-1"><Sliders size={11} /> Config Panel</span>
                  {!selectedNode.id.startsWith("node_") && (
                    <button
                      onClick={() => handleDeleteNode(selectedNode.id)}
                      className="text-red-400 hover:text-red-500 bg-red-950/20 hover:bg-red-950/40 p-1 rounded-md"
                      title="Delete deck module"
                    >
                      <Trash2 size={10} />
                    </button>
                  )}
                </h4>
                
                <h3 className="text-xs font-mono font-bold text-white mb-1 leading-tight">{selectedNode.label}</h3>
                <p className="text-[9px] text-white/55 font-serif mb-4 leading-relaxed">{selectedNode.description}</p>

                <div className="space-y-3 pt-3 border-t border-white/5">
                  {Object.entries(selectedNode.config).map(([cfgKey, cfgVal]) => (
                    <div key={cfgKey} className="space-y-1">
                      <label className="text-[8px] font-mono uppercase text-white/40">{cfgKey.replace("_", " ")}</label>
                      <input 
                        type="text"
                        value={cfgVal}
                        onChange={(e) => handleConfigChange(cfgKey, e.target.value)}
                        className="w-full bg-[#05090f] border border-white/10 rounded px-2 py-1 text-[10px] font-mono text-cyan-300 focus:border-cyan-500 outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center text-white/30 p-2 italic leading-relaxed">
                <Sliders size={18} className="mb-2 opacity-30" />
                <span className="text-[9px] font-mono">Tap any visual pipeline module to configure its physical attributes or trigger vectors.</span>
              </div>
            )}
          </div>

          {/* Simulated Debug Log Console */}
          <div className="mt-4 shrink-0 bg-[#020508] border border-white/5 p-2 rounded-xl h-[95px] flex flex-col overflow-hidden">
            <span className="text-[8px] font-mono font-bold text-pink-400 uppercase mb-1 tracking-widest flex items-center gap-1">
              <Cpu size={10} /> Active Diagnostics
            </span>
            <div className="flex-1 overflow-y-auto font-mono text-[7px] text-white/50 space-y-1 pr-1 scrollbar-hide">
              {simLog.length === 0 ? (
                <span className="text-white/20 italic">"Waiting for neural process execution diagnostics..."</span>
              ) : (
                simLog.map((log, idx) => (
                  <div key={idx} className="leading-tight">{log}</div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
