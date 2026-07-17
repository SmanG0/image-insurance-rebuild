export type NodeKind = "source" | "code" | "if" | "and" | "split" | "arrange" | "concatenate" | "collate" | "output";

export type Collection = "clients" | "policies" | "claims" | "debitNotes" | "insurers";

export interface SourceConfig {
  collection: Collection;
}
export interface CodeConfig {
  code: string;
}
export interface IfConfig {
  field: string;
  operator: "equals" | "contains" | "gt" | "lt" | "isEmpty" | "isNotEmpty";
  value: string;
}
export interface AndConfig {
  key: string;
}
export interface SplitConfig {
  count: number;
}
export interface ArrangeConfig {
  field: string;
  direction: "asc" | "desc";
}
export interface ConcatenateConfig {
  separator: string;
}
export interface CollateConfig {
  field: string;
}
/** Broad on purpose — each node kind's config shape is narrowed via `as`
 * casts at the read site (see FlowNode.tsx / nodeDefs.ts), since a real
 * discriminated union here would require threading the node's `kind`
 * through every config consumer for no practical benefit at this scale. */
export type NodeConfig = Record<string, unknown>;

export interface PortDef {
  id: string;
  label: string;
}

export interface FlowNodeData {
  kind: NodeKind;
  config: NodeConfig;
  result?: { outputs: Record<string, unknown>; error?: string };
  [key: string]: unknown;
}

export interface SavedFlow {
  id: string;
  name: string;
  nodes: { id: string; type: string; position: { x: number; y: number }; data: FlowNodeData }[];
  edges: { id: string; source: string; sourceHandle?: string | null; target: string; targetHandle?: string | null }[];
}
