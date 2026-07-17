"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { Node } from "@xyflow/react";
import type { FlowNodeKind } from "@/lib/automations/flowGraphs";

const KIND_COLOR: Record<FlowNodeKind, string> = {
  trigger: "var(--brass-500)",
  check: "var(--ink-600)",
  ai: "#7c5cd6",
  action: "var(--success-600)",
};

const KIND_LABEL: Record<FlowNodeKind, string> = {
  trigger: "TRIGGER",
  check: "CHECK",
  ai: "AI STEP",
  action: "ACTION",
};

export type StepNodeType = Node<{ label: string; kind: FlowNodeKind }, "stepNode">;

export function StepNode({ data }: NodeProps<StepNodeType>) {
  const color = KIND_COLOR[data.kind];
  return (
    <div
      className="bevel-out"
      style={{
        width: 170,
        padding: "10px 12px",
        borderLeft: `3px solid ${color}`,
        boxShadow: "var(--shadow-pop)",
      }}
    >
      <Handle type="target" position={Position.Left} style={{ background: color }} />
      <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.05em", color }}>{KIND_LABEL[data.kind]}</div>
      <div style={{ fontSize: 12.5, fontWeight: 500, whiteSpace: "pre-line", marginTop: 2 }}>{data.label}</div>
      <Handle type="source" position={Position.Right} style={{ background: color }} />
    </div>
  );
}
