import type {
  AndConfig,
  ArrangeConfig,
  CodeConfig,
  Collection,
  CollateConfig,
  ConcatenateConfig,
  IfConfig,
  NodeConfig,
  NodeKind,
  PortDef,
  SourceConfig,
  SplitConfig,
} from "./types";

export interface ExecContext {
  getCollection: (name: Collection) => Record<string, unknown>[];
}

export interface NodeDef {
  kind: NodeKind;
  label: string;
  color: string;
  description: string;
  inputs: PortDef[];
  outputs: PortDef[];
  defaultConfig: NodeConfig;
  execute: (inputs: Record<string, unknown>, config: NodeConfig, ctx: ExecContext) => Record<string, unknown>;
}

function asArray(v: unknown): Record<string, unknown>[] {
  return Array.isArray(v) ? (v as Record<string, unknown>[]) : [];
}

function getField(item: Record<string, unknown>, field: string): unknown {
  return field ? item[field] : undefined;
}

function evalCondition(value: unknown, operator: IfConfig["operator"], target: string): boolean {
  switch (operator) {
    case "equals":
      return String(value ?? "") === target;
    case "contains":
      return String(value ?? "").toLowerCase().includes(target.toLowerCase());
    case "gt":
      return Number(value) > Number(target);
    case "lt":
      return Number(value) < Number(target);
    case "isEmpty":
      return value === undefined || value === null || value === "";
    case "isNotEmpty":
      return !(value === undefined || value === null || value === "");
    default:
      return false;
  }
}

export const NODE_DEFS: Record<NodeKind, NodeDef> = {
  source: {
    kind: "source",
    label: "Source",
    color: "#4b5875",
    description: "Pull live records from a collection",
    inputs: [],
    outputs: [{ id: "out", label: "records" }],
    defaultConfig: { collection: "policies" } satisfies SourceConfig,
    execute: (_inputs, config, ctx) => {
      const { collection } = config as unknown as SourceConfig;
      return { out: ctx.getCollection(collection) };
    },
  },
  code: {
    kind: "code",
    label: "Code",
    color: "#7c5cd6",
    description: "Run custom JavaScript against the input",
    inputs: [{ id: "in", label: "input" }],
    outputs: [{ id: "out", label: "output" }],
    defaultConfig: { code: "// input is whatever flows in\nreturn input;" } satisfies CodeConfig,
    execute: (inputs, config) => {
      const { code } = config as unknown as CodeConfig;
      try {
        // Intentional: this node exists to run the user's own script, entirely client-side, against their own in-memory demo data.
        const fn = new Function("input", code);
        return { out: fn(inputs.in) };
      } catch (err) {
        throw new Error(err instanceof Error ? err.message : "Code node failed.");
      }
    },
  },
  if: {
    kind: "if",
    label: "If",
    color: "#b7862f",
    description: "Branch records into Yes / No by a condition",
    inputs: [{ id: "in", label: "records" }],
    outputs: [
      { id: "yes", label: "Yes" },
      { id: "no", label: "No" },
    ],
    defaultConfig: { field: "", operator: "isNotEmpty", value: "" } satisfies IfConfig,
    execute: (inputs, config) => {
      const { field, operator, value } = config as unknown as IfConfig;
      const list = asArray(inputs.in);
      const yes: Record<string, unknown>[] = [];
      const no: Record<string, unknown>[] = [];
      for (const item of list) {
        (evalCondition(getField(item, field), operator, value) ? yes : no).push(item);
      }
      return { yes, no };
    },
  },
  and: {
    kind: "and",
    label: "And",
    color: "#0e8c86",
    description: "Keep records present in both inputs, matched by a key field",
    inputs: [
      { id: "a", label: "A" },
      { id: "b", label: "B" },
    ],
    outputs: [{ id: "out", label: "records" }],
    defaultConfig: { key: "id" } satisfies AndConfig,
    execute: (inputs, config) => {
      const { key } = config as unknown as AndConfig;
      const a = asArray(inputs.a);
      const b = asArray(inputs.b);
      const bKeys = new Set(b.map((item) => JSON.stringify(getField(item, key))));
      return { out: a.filter((item) => bKeys.has(JSON.stringify(getField(item, key)))) };
    },
  },
  split: {
    kind: "split",
    label: "Split",
    color: "#2f6fed",
    description: "Split records into a first batch and the rest",
    inputs: [{ id: "in", label: "records" }],
    outputs: [
      { id: "first", label: "First" },
      { id: "rest", label: "Rest" },
    ],
    defaultConfig: { count: 5 } satisfies SplitConfig,
    execute: (inputs, config) => {
      const { count } = config as unknown as SplitConfig;
      const list = asArray(inputs.in);
      return { first: list.slice(0, count), rest: list.slice(count) };
    },
  },
  arrange: {
    kind: "arrange",
    label: "Arrange",
    color: "#1f7a54",
    description: "Sort records by a field",
    inputs: [{ id: "in", label: "records" }],
    outputs: [{ id: "out", label: "records" }],
    defaultConfig: { field: "", direction: "asc" } satisfies ArrangeConfig,
    execute: (inputs, config) => {
      const { field, direction } = config as unknown as ArrangeConfig;
      const list = asArray(inputs.in).slice();
      list.sort((a, b) => {
        const av = getField(a, field);
        const bv = getField(b, field);
        if (av === bv) return 0;
        const cmp = (av ?? "") > (bv ?? "") ? 1 : -1;
        return direction === "asc" ? cmp : -cmp;
      });
      return { out: list };
    },
  },
  concatenate: {
    kind: "concatenate",
    label: "Concatenate",
    color: "#d1477a",
    description: "Join two inputs into one",
    inputs: [
      { id: "a", label: "A" },
      { id: "b", label: "B" },
    ],
    outputs: [{ id: "out", label: "result" }],
    defaultConfig: { separator: ", " } satisfies ConcatenateConfig,
    execute: (inputs, config) => {
      const { separator } = config as unknown as ConcatenateConfig;
      const a = inputs.a;
      const b = inputs.b;
      if (Array.isArray(a) || Array.isArray(b)) {
        return { out: [...asArray(a), ...asArray(b)] };
      }
      return { out: [a, b].filter((v) => v !== undefined && v !== null && v !== "").join(separator) };
    },
  },
  collate: {
    kind: "collate",
    label: "Collate",
    color: "#5b4b9e",
    description: "Group records by a field",
    inputs: [{ id: "in", label: "records" }],
    outputs: [{ id: "out", label: "groups" }],
    defaultConfig: { field: "" } satisfies CollateConfig,
    execute: (inputs, config) => {
      const { field } = config as unknown as CollateConfig;
      const list = asArray(inputs.in);
      const groups = new Map<string, Record<string, unknown>[]>();
      for (const item of list) {
        const key = String(getField(item, field) ?? "(none)");
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key)!.push(item);
      }
      return { out: [...groups.entries()].map(([key, items]) => ({ key, count: items.length, items })) };
    },
  },
  output: {
    kind: "output",
    label: "Output",
    color: "#b7862f",
    description: "View the final result",
    inputs: [{ id: "in", label: "result" }],
    outputs: [],
    defaultConfig: {},
    execute: (inputs) => ({ __result: inputs.in }),
  },
};
