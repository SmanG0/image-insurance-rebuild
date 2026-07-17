import { create } from "zustand";
import type { SavedFlow } from "@/lib/flowbuilder/types";

interface FlowsState {
  flows: SavedFlow[];
  createFlow: (name: string) => SavedFlow;
  updateFlow: (flow: SavedFlow) => void;
  renameFlow: (id: string, name: string) => void;
  deleteFlow: (id: string) => void;
}

let counter = 1;

function blankFlow(name: string): SavedFlow {
  const id = `flow-${counter++}`;
  return {
    id,
    name,
    nodes: [
      {
        id: `${id}-source`,
        type: "logicNode",
        position: { x: 60, y: 160 },
        data: { kind: "source", config: { collection: "policies" } },
      },
      {
        id: `${id}-output`,
        type: "logicNode",
        position: { x: 520, y: 160 },
        data: { kind: "output", config: {} },
      },
    ],
    edges: [],
  };
}

export const useFlows = create<FlowsState>((set) => ({
  flows: [],
  createFlow: (name) => {
    const flow = blankFlow(name);
    set((s) => ({ flows: [...s.flows, flow] }));
    return flow;
  },
  updateFlow: (flow) => {
    set((s) => ({ flows: s.flows.map((f) => (f.id === flow.id ? flow : f)) }));
  },
  renameFlow: (id, name) => {
    set((s) => ({ flows: s.flows.map((f) => (f.id === id ? { ...f, name } : f)) }));
  },
  deleteFlow: (id) => {
    set((s) => ({ flows: s.flows.filter((f) => f.id !== id) }));
  },
}));
