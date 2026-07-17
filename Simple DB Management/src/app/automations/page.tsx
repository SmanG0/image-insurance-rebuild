"use client";

import { useState } from "react";
import Link from "next/link";
import { AUTOMATIONS, useAutomations } from "@/lib/store/useAutomations";
import { useFlows } from "@/lib/store/useFlows";
import { PresetPanel } from "@/components/flowbuilder/PresetPanel";
import { FlowCanvas } from "@/components/flowbuilder/FlowCanvas";

type Selection = { kind: "preset"; id: string } | { kind: "flow"; id: string };

export default function AutomationsPage() {
  const enabled = useAutomations((s) => s.enabled);
  const toggle = useAutomations((s) => s.toggle);
  const flows = useFlows((s) => s.flows);
  const createFlow = useFlows((s) => s.createFlow);
  const deleteFlow = useFlows((s) => s.deleteFlow);

  const [selection, setSelection] = useState<Selection>({ kind: "preset", id: AUTOMATIONS[0].id });
  const [railOpen, setRailOpen] = useState(false);

  const selectedPreset = selection.kind === "preset" ? AUTOMATIONS.find((a) => a.id === selection.id) : undefined;
  const selectedFlow = selection.kind === "flow" ? flows.find((f) => f.id === selection.id) : undefined;

  function handleNewFlow() {
    const flow = createFlow(`Custom Flow ${flows.length + 1}`);
    setSelection({ kind: "flow", id: flow.id });
    setRailOpen(false);
  }

  function handleDeleteFlow(id: string) {
    deleteFlow(id);
    if (selection.kind === "flow" && selection.id === id) {
      setSelection({ kind: "preset", id: AUTOMATIONS[0].id });
    }
  }

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden relative" style={{ background: "var(--paper-0)" }}>
      <div className="flex items-center gap-3 px-3 flex-shrink-0" style={{ height: 40, background: "var(--paper-50)", borderBottom: "1px solid var(--paper-200)" }}>
        <button
          onClick={() => setRailOpen((v) => !v)}
          className="flex items-center justify-center rounded"
          style={{ width: 26, height: 26, color: railOpen ? "var(--brass-600)" : "var(--ink-600)" }}
          title={railOpen ? "Hide automations list" : "Show automations list"}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="M9 4 V20" />
            {railOpen ? <path d="M14 9 L11 12 L14 15" /> : <path d="M11 9 L14 12 L11 15" />}
          </svg>
        </button>
        <Link href="/" className="text-sm" style={{ color: "var(--ink-600)" }}>
          ← Desktop
        </Link>
        <span style={{ color: "var(--paper-200)" }}>|</span>
        <span className="font-display font-semibold" style={{ color: "var(--ink-900)", fontSize: 13.5 }}>
          Automations
        </span>
        <span className="text-xs" style={{ color: "var(--ink-400)" }}>
          {selectedPreset ? selectedPreset.name : selectedFlow?.name}
        </span>
      </div>

      <div className="flex-1 relative overflow-hidden">
        {/* Canvas fills the entire area by default — the rail is an overlay drawer, not a layout column */}
        <div className="absolute inset-0">
          {selectedPreset && <PresetPanel automation={selectedPreset} />}
          {selectedFlow && <FlowCanvas key={selectedFlow.id} flow={selectedFlow} />}
        </div>

        {railOpen && (
          <>
            <div className="absolute inset-0 z-20" style={{ background: "rgba(10,15,28,0.35)" }} onClick={() => setRailOpen(false)} />
            <div
              className="absolute top-0 left-0 bottom-0 w-72 z-30 overflow-auto"
              style={{ background: "var(--paper-0)", boxShadow: "var(--shadow-window)" }}
            >
              <div className="p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wide mb-2" style={{ color: "var(--ink-600)" }}>
                  Presets
                </div>
                {AUTOMATIONS.map((a) => (
                  <div
                    key={a.id}
                    onClick={() => {
                      setSelection({ kind: "preset", id: a.id });
                      setRailOpen(false);
                    }}
                    className="p-2.5 rounded-lg cursor-pointer mb-1 transition-colors"
                    style={{
                      background: selection.kind === "preset" && selection.id === a.id ? "var(--brass-100)" : "transparent",
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{a.name}</span>
                      <input
                        type="checkbox"
                        checked={enabled[a.id]}
                        onChange={(e) => {
                          e.stopPropagation();
                          toggle(a.id);
                        }}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                    <div className="text-[11px]" style={{ color: "var(--ink-600)" }}>
                      {a.triggerLabel}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3 border-t" style={{ borderColor: "var(--paper-100)" }}>
                <div className="flex items-center justify-between mb-2">
                  <div className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: "var(--ink-600)" }}>
                    Custom Flows
                  </div>
                  <button onClick={handleNewFlow} className="retro-btn" style={{ padding: "3px 8px", fontSize: 11 }}>
                    + New
                  </button>
                </div>
                {flows.length === 0 && (
                  <div className="text-xs" style={{ color: "var(--ink-600)" }}>
                    Build your own automation with logic nodes — click + New.
                  </div>
                )}
                {flows.map((f) => (
                  <div
                    key={f.id}
                    onClick={() => {
                      setSelection({ kind: "flow", id: f.id });
                      setRailOpen(false);
                    }}
                    className="p-2.5 rounded-lg cursor-pointer mb-1 flex items-center justify-between"
                    style={{ background: selection.kind === "flow" && selection.id === f.id ? "var(--brass-100)" : "transparent" }}
                  >
                    <span className="text-sm font-medium">{f.name}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteFlow(f.id);
                      }}
                      className="text-xs"
                      style={{ color: "var(--danger-600)" }}
                      title="Delete flow"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
