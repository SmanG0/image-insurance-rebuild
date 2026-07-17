import type { SavedFlow, FlowNodeData, SourceConfig } from "./types";
import { COLLECTION_FIELDS, ALL_FIELDS } from "./fieldSchemas";

/**
 * Field options for a node's dropdowns: prefer the live cached result of
 * whatever feeds into it (real keys, post-transform), fall back to the
 * upstream Source node's collection schema, and fall back again to the
 * union of every known collection so the dropdown is never empty.
 */
export function resolveFieldsForNode(nodeId: string, nodes: SavedFlow["nodes"], edges: SavedFlow["edges"]): string[] {
  const incoming = edges.find((e) => e.target === nodeId);
  if (!incoming) return ALL_FIELDS;

  const upstream = nodes.find((n) => n.id === incoming.source);
  if (!upstream) return ALL_FIELDS;

  const upstreamData = upstream.data as FlowNodeData;
  const cachedResult = upstreamData.result;
  if (cachedResult && !cachedResult.error) {
    const handle = incoming.sourceHandle ?? "out";
    const value = cachedResult.outputs[handle];
    if (Array.isArray(value) && value.length > 0 && typeof value[0] === "object" && value[0] !== null) {
      return Object.keys(value[0] as Record<string, unknown>).sort();
    }
  }

  if (upstreamData.kind === "source") {
    const collection = (upstreamData.config as unknown as SourceConfig).collection;
    if (collection && COLLECTION_FIELDS[collection]) return COLLECTION_FIELDS[collection];
  }

  return ALL_FIELDS;
}
