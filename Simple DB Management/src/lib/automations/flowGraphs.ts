import type { Edge, Node } from "@xyflow/react";

export type FlowNodeKind = "trigger" | "check" | "ai" | "action";

function node(id: string, label: string, kind: FlowNodeKind, x: number, y = 0): Node {
  return {
    id,
    position: { x, y },
    data: { label, kind },
    type: "stepNode",
  };
}

function edge(source: string, target: string): Edge {
  return { id: `${source}-${target}`, source, target, animated: true };
}

const GAP = 220;

export const FLOW_GRAPHS: Record<string, { nodes: Node[]; edges: Edge[] }> = {
  "renewal-reminders": {
    nodes: [
      node("t", "Trigger\nNightly 06:00", "trigger", 0),
      node("c", "Find policies\nexpiring ≤30 days", "check", GAP),
      node("a", "AI: Draft\nrenewal letter", "ai", GAP * 2),
      node("x", "Log to\nPolicy Communications", "action", GAP * 3),
    ],
    edges: [edge("t", "c"), edge("c", "a"), edge("a", "x")],
  },
  "duplicate-detector": {
    nodes: [
      node("t", "Trigger\nClient Saved", "trigger", 0),
      node("c", "Fuzzy match\nname + PIN + phone", "check", GAP),
      node("f", "Flag candidate\nduplicates", "check", GAP * 2),
      node("x", "Add to\nReview Queue", "action", GAP * 3),
    ],
    edges: [edge("t", "c"), edge("c", "f"), edge("f", "x")],
  },
  "stale-review-flag": {
    nodes: [
      node("t", "Trigger\nWeekly, Monday", "trigger", 0),
      node("c", "Check policies not\nreviewed in 2+ years", "check", GAP),
      node("x", "Flag for review", "action", GAP * 2),
    ],
    edges: [edge("t", "c"), edge("c", "x")],
  },
  "claim-document-nudge": {
    nodes: [
      node("t", "Trigger\nClaim Pending", "trigger", 0),
      node("c", "Check required\ndocuments received", "check", GAP),
      node("a", "AI: Draft\nnudge message", "ai", GAP * 2),
      node("x", "Notify\nstaff / client", "action", GAP * 3),
    ],
    edges: [edge("t", "c"), edge("c", "a"), edge("a", "x")],
  },
};
