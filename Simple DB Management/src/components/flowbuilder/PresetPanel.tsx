"use client";

import { useMemo, useRef, useState } from "react";
import { ReactFlow, Background, Controls, type NodeTypes } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { AutomationDef } from "@/lib/store/useAutomations";
import { useAutomations } from "@/lib/store/useAutomations";
import { FLOW_GRAPHS } from "@/lib/automations/flowGraphs";
import { runAutomation } from "@/lib/automations/runners";
import { StepNode } from "@/components/automations/StepNode";
import { CollapsiblePanel } from "./CollapsiblePanel";
import { RetroButton } from "@/components/controls/Retro";

const NODE_TYPES: NodeTypes = { stepNode: StepNode };
const EMPTY_LOG: never[] = [];

export function PresetPanel({ automation }: { automation: AutomationDef }) {
  const enabled = useAutomations((s) => s.enabled[automation.id]);
  const logs = useAutomations((s) => s.logs[automation.id] ?? EMPTY_LOG);
  const appendLog = useAutomations((s) => s.appendLog);
  const clearLog = useAutomations((s) => s.clearLog);
  const [running, setRunning] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const graph = FLOW_GRAPHS[automation.id];
  const nodes = useMemo(() => graph.nodes, [graph]);
  const edges = useMemo(() => graph.edges, [graph]);

  async function handleRunNow() {
    setRunning(true);
    clearLog(automation.id);
    const entries = await runAutomation(automation.id);
    for (const entry of entries) appendLog(automation.id, entry);
    setRunning(false);
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) {
      document.exitFullscreen();
      setIsFullscreen(false);
    } else {
      wrapperRef.current?.requestFullscreen();
      setIsFullscreen(true);
    }
  }

  return (
    <div ref={wrapperRef} className="flex flex-col h-full relative" style={{ background: "var(--paper-0)" }}>
      <div className="flex-1 relative">
        <ReactFlow nodes={nodes} edges={edges} nodeTypes={NODE_TYPES} fitView proOptions={{ hideAttribution: true }}>
          <Background gap={20} size={1.4} color="var(--paper-200)" />
          <Controls showInteractive={false} position="bottom-right" />
        </ReactFlow>

        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          <div className="pointer-events-auto px-2 py-1 rounded" style={{ background: "var(--paper-0)", boxShadow: "var(--shadow-pop)" }}>
            <div className="font-display font-semibold text-sm">{automation.name}</div>
            <div className="text-[11px]" style={{ color: "var(--ink-600)" }}>
              {automation.description}
            </div>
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
            <RetroButton onClick={handleRunNow} disabled={running || !enabled}>
              {running ? "Running…" : "Run Now"}
            </RetroButton>
          </div>
        </div>
      </div>

      <CollapsiblePanel title="Run Log" defaultCollapsed>
        <div className="p-3 font-mono text-xs" style={{ background: "var(--ink-900)", color: "#d7e0f0" }}>
          {logs.length === 0 && <div style={{ color: "#7d8aa3" }}>Click &quot;Run Now&quot; to execute this automation against live data.</div>}
          {logs.map((entry, i) => (
            <div key={i} className="mb-1">
              <span style={{ color: "#5b6b85" }}>{new Date(entry.timestamp).toLocaleTimeString()}</span>{" "}
              <span
                style={{
                  color: entry.level === "flag" ? "var(--brass-500)" : entry.level === "ai" ? "#b39ce8" : entry.level === "error" ? "#ff8a80" : "#9fb3d1",
                }}
              >
                [{entry.level.toUpperCase()}]
              </span>{" "}
              {entry.message}
            </div>
          ))}
        </div>
      </CollapsiblePanel>
    </div>
  );
}
