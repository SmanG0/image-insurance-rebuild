import type { FlowNodeData, SavedFlow } from "./types";
import { NODE_DEFS, type ExecContext } from "./nodeDefs";

export interface NodeResult {
  outputs: Record<string, unknown>;
  error?: string;
}

export interface GraphExecution {
  order: string[];
  results: Map<string, NodeResult>;
}

/**
 * Topologically executes a node graph (Kahn's algorithm), passing each
 * node's outputs along its outgoing edges into the next node's named
 * input ports. Runs entirely client-side against live app data. Also
 * returns the processing order so callers can replay it as a step-by-step
 * animation without re-running the (synchronous, instant) computation.
 */
export function executeGraph(nodes: SavedFlow["nodes"], edges: SavedFlow["edges"], ctx: ExecContext): GraphExecution {
  const results = new Map<string, NodeResult>();
  const order: string[] = [];
  const incomingCount = new Map<string, number>();
  const dependents = new Map<string, string[]>();

  for (const node of nodes) {
    incomingCount.set(node.id, 0);
    dependents.set(node.id, []);
  }
  for (const edge of edges) {
    incomingCount.set(edge.target, (incomingCount.get(edge.target) ?? 0) + 1);
    dependents.get(edge.source)?.push(edge.target);
  }

  const queue = nodes.filter((n) => (incomingCount.get(n.id) ?? 0) === 0).map((n) => n.id);
  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const processed = new Set<string>();

  while (queue.length > 0) {
    const nodeId = queue.shift()!;
    const node = nodeById.get(nodeId);
    if (!node) continue;
    processed.add(nodeId);
    order.push(nodeId);

    const def = NODE_DEFS[(node.data as FlowNodeData).kind];
    const inputs: Record<string, unknown> = {};
    for (const edge of edges.filter((e) => e.target === nodeId)) {
      const sourceResult = results.get(edge.source);
      if (!sourceResult || sourceResult.error) continue;
      const sourceHandle = edge.sourceHandle ?? def.inputs[0]?.id ?? "out";
      const targetHandle = edge.targetHandle ?? def.inputs[0]?.id ?? "in";
      inputs[targetHandle] = sourceResult.outputs[sourceHandle];
    }

    try {
      const outputs = def.execute(inputs, (node.data as FlowNodeData).config, ctx);
      results.set(nodeId, { outputs });
    } catch (err) {
      results.set(nodeId, { outputs: {}, error: err instanceof Error ? err.message : "Node failed." });
    }

    for (const dep of dependents.get(nodeId) ?? []) {
      const remaining = (incomingCount.get(dep) ?? 0) - 1;
      incomingCount.set(dep, remaining);
      if (remaining === 0) queue.push(dep);
    }
  }

  for (const node of nodes) {
    if (!processed.has(node.id)) {
      results.set(node.id, { outputs: {}, error: "Skipped — part of a cycle or missing upstream connection." });
      order.push(node.id);
    }
  }

  return { order, results };
}
