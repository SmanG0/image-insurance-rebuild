"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  useReactFlow,
  type NodeTypes,
  type Connection,
  type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useDb } from "@/lib/store/useDb";
import { useFlows } from "@/lib/store/useFlows";
import type { SavedFlow, NodeKind } from "@/lib/flowbuilder/types";
import { NODE_DEFS } from "@/lib/flowbuilder/nodeDefs";
import { executeGraph } from "@/lib/flowbuilder/executeGraph";
import { resolveFieldsForNode } from "@/lib/flowbuilder/resolveFields";
import { FlowNode, NODE_DRAG_HANDLE, type LogicNodeType, type NodeStatus } from "./FlowNode";
import { NodePalette } from "./NodePalette";
import { CollapsiblePanel } from "./CollapsiblePanel";
import { RetroButton } from "@/components/controls/Retro";

const NODE_TYPES: NodeTypes = { logicNode: FlowNode };
let nodeCounter = 1;
const STEP_DELAY_MS = 380;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function CanvasInner({ flow }: { flow: SavedFlow }) {
  const updateFlow = useFlows((s) => s.updateFlow);
  const db = useDb();
  const { screenToFlowPosition } = useReactFlow();
  const wrapperRef = useRef<HTMLDivElement>(null);

  const [nodes, setNodes, onNodesChange] = useNodesState<LogicNodeType>(flow.nodes as LogicNodeType[]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(flow.edges);
  const [finalResult, setFinalResult] = useState<unknown>(undefined);
  const [runError, setRunError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setNodes(flow.nodes as LogicNodeType[]);
    setEdges(flow.edges);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFinalResult(undefined);
    setRunError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flow.id]);

  useEffect(() => {
    updateFlow({ id: flow.id, name: flow.name, nodes: nodes as SavedFlow["nodes"], edges: edges as SavedFlow["edges"] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes, edges]);

  useEffect(() => {
    function onFsChange() {
      setIsFullscreen(!!document.fullscreenElement);
    }
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const onConnect = useCallback((connection: Connection) => setEdges((eds) => addEdge({ ...connection }, eds)), [setEdges]);

  const onConfigChange = useCallback(
    (nodeId: string, patch: Record<string, unknown>) => {
      setNodes((nds) => nds.map((n) => (n.id === nodeId ? { ...n, data: { ...n.data, config: { ...n.data.config, ...patch } } } : n)));
    },
    [setNodes]
  );

  const nodesWithHandlers = nodes.map((n) => ({
    ...n,
    dragHandle: `.${NODE_DRAG_HANDLE}`,
    data: {
      ...n.data,
      onConfigChange,
      availableFields: resolveFieldsForNode(n.id, nodes as SavedFlow["nodes"], edges as SavedFlow["edges"]),
    },
  }));

  function onDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    const kind = e.dataTransfer.getData("application/flow-node-kind") as NodeKind;
    if (!kind || !NODE_DEFS[kind]) return;
    const position = screenToFlowPosition({ x: e.clientX, y: e.clientY });
    const id = `node-${nodeCounter++}`;
    const newNode: LogicNodeType = {
      id,
      type: "logicNode",
      position,
      dragHandle: `.${NODE_DRAG_HANDLE}`,
      data: { kind, config: { ...NODE_DEFS[kind].defaultConfig } },
    };
    setNodes((nds) => [...nds, newNode]);
  }

  function setNodeStatus(nodeId: string, status: NodeStatus) {
    setNodes((nds) => nds.map((n) => (n.id === nodeId ? { ...n, data: { ...n.data, status } } : n)));
  }

  async function runFlow() {
    if (running) return;
    setRunning(true);
    setRunError(null);
    setNodes((nds) => nds.map((n) => ({ ...n, data: { ...n.data, status: "idle" as NodeStatus } })));
    setEdges((eds) => eds.map((e) => ({ ...e, animated: false, style: { stroke: "var(--paper-200)", strokeWidth: 1.5 } })));

    const { order, results } = executeGraph(nodes as SavedFlow["nodes"], edges as SavedFlow["edges"], {
      getCollection: (name) => db[name] as unknown as Record<string, unknown>[],
    });

    for (const nodeId of order) {
      setNodeStatus(nodeId, "running");
      await sleep(STEP_DELAY_MS);
      const result = results.get(nodeId);
      setNodes((nds) => nds.map((n) => (n.id === nodeId ? { ...n, data: { ...n.data, result, status: result?.error ? "error" : "done" } } : n)));
      setEdges((eds) =>
        eds.map((e) =>
          e.target === nodeId
            ? { ...e, animated: false, style: { stroke: result?.error ? "var(--danger-600)" : "var(--success-600)", strokeWidth: 2 } }
            : e
        )
      );
    }

    const outputNode = nodes.find((n) => n.data.kind === "output");
    if (outputNode) {
      const r = results.get(outputNode.id);
      if (r?.error) setRunError(r.error);
      else setFinalResult(r?.outputs.__result);
    }
    setRunning(false);
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      wrapperRef.current?.parentElement?.requestFullscreen();
    }
  }

  return (
    <div ref={wrapperRef} className="flex flex-col h-full relative" style={{ background: "var(--paper-0)" }}>
      <div className="flex-1 relative" onDragOver={onDragOver} onDrop={onDrop}>
        <ReactFlow
          nodes={nodesWithHandlers}
          edges={edges}
          nodeTypes={NODE_TYPES}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          fitView
          proOptions={{ hideAttribution: true }}
          defaultEdgeOptions={{ style: { stroke: "var(--paper-200)", strokeWidth: 1.5 } }}
          minZoom={0.15}
          maxZoom={2}
          panOnScroll
          selectionOnDrag
        >
          <Background gap={20} size={1.4} color="var(--paper-200)" />
          <Controls showInteractive={false} position="bottom-right" />
          <MiniMap pannable zoomable style={{ background: "var(--paper-50)" }} position="bottom-left" />
        </ReactFlow>

        {/* Floating top toolbar — n8n-style: overlays the canvas, doesn't shrink it */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              onClick={() => setPaletteOpen((v) => !v)}
              className="retro-btn flex items-center gap-1.5"
              style={{ background: paletteOpen ? "var(--brass-100)" : undefined }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M4 6 H20 M4 12 H20 M4 18 H20" />
              </svg>
              Nodes
            </button>
            <span className="font-display font-semibold text-sm px-2 py-1 rounded" style={{ background: "var(--paper-0)", boxShadow: "var(--shadow-pop)" }}>
              {flow.name}
            </span>
          </div>
          <div className="flex items-center gap-2 pointer-events-auto">
            <button onClick={toggleFullscreen} className="retro-btn" title={isFullscreen ? "Exit full screen" : "Full screen"}>
              {isFullscreen ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 4 V9 H4 M15 4 V9 H20 M9 20 V15 H4 M15 20 V15 H20" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 9 V4 H9 M15 4 H20 V9 M20 15 V20 H15 M9 20 H4 V15" />
                </svg>
              )}
            </button>
            <RetroButton onClick={runFlow} disabled={running}>
              {running ? "Running…" : "Run Flow"}
            </RetroButton>
          </div>
        </div>

        {/* Floating node palette — toggleable, overlays the canvas */}
        {paletteOpen && (
          <div className="absolute top-14 left-3 bottom-3 w-56 z-10" style={{ boxShadow: "var(--shadow-window)", borderRadius: "var(--radius-md)" }}>
            <div className="bevel-out h-full overflow-hidden">
              <NodePalette />
            </div>
          </div>
        )}
      </div>

      <CollapsiblePanel title="Result" defaultCollapsed>
        <div className="p-3 font-mono text-xs" style={{ color: "var(--ink-900)" }}>
          {runError && <div style={{ color: "var(--danger-600)" }}>⚠ {runError}</div>}
          {!runError && finalResult === undefined && (
            <div style={{ color: "var(--ink-600)" }}>Click &quot;Run Flow&quot; — the Output node&apos;s result appears here.</div>
          )}
          {!runError && Array.isArray(finalResult) && (
            <table className="retro-grid">
              <thead>
                <tr>
                  {finalResult.length > 0 &&
                    Object.keys(finalResult[0] as Record<string, unknown>)
                      .slice(0, 8)
                      .map((k) => <th key={k}>{k}</th>)}
                </tr>
              </thead>
              <tbody>
                {finalResult.slice(0, 50).map((row, i) => (
                  <tr key={i}>
                    {Object.keys(row as Record<string, unknown>)
                      .slice(0, 8)
                      .map((k) => (
                        <td key={k}>{String((row as Record<string, unknown>)[k] ?? "")}</td>
                      ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {!runError && finalResult !== undefined && !Array.isArray(finalResult) && <pre>{JSON.stringify(finalResult, null, 2)}</pre>}
        </div>
      </CollapsiblePanel>
    </div>
  );
}

export function FlowCanvas({ flow }: { flow: SavedFlow }) {
  return (
    <ReactFlowProvider>
      <CanvasInner flow={flow} />
    </ReactFlowProvider>
  );
}
