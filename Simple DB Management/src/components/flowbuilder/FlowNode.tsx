"use client";

import { Handle, Position, type NodeProps, type Node } from "@xyflow/react";
import type { FlowNodeData, AndConfig, ArrangeConfig, CodeConfig, CollateConfig, ConcatenateConfig, IfConfig, SourceConfig, SplitConfig } from "@/lib/flowbuilder/types";
import { NODE_DEFS } from "@/lib/flowbuilder/nodeDefs";

export type NodeStatus = "idle" | "running" | "done" | "error";
export type LogicNodeType = Node<FlowNodeData & { status?: NodeStatus; onConfigChange?: (id: string, patch: Record<string, unknown>) => void; availableFields?: string[] }, "logicNode">;

export const NODE_DRAG_HANDLE = "flow-node-drag-handle";

function summarize(value: unknown): string {
  if (Array.isArray(value)) return `${value.length} record${value.length === 1 ? "" : "s"}`;
  if (value === undefined) return "—";
  if (typeof value === "object" && value !== null) return "1 object";
  return String(value);
}

type AnyNodeConfig = SourceConfig & CodeConfig & IfConfig & AndConfig & SplitConfig & ArrangeConfig & ConcatenateConfig & CollateConfig;

function FieldSelect({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <select className="retro-select text-xs" value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">-- field --</option>
      {options.map((f) => (
        <option key={f} value={f}>
          {f}
        </option>
      ))}
      {value && !options.includes(value) && <option value={value}>{value}</option>}
    </select>
  );
}

export function FlowNode({ id, data, selected }: NodeProps<LogicNodeType>) {
  const def = NODE_DEFS[data.kind];
  const config = data.config as unknown as AnyNodeConfig;
  const fields = data.availableFields ?? [];
  const status = data.status ?? "idle";

  function patch(p: Record<string, unknown>) {
    data.onConfigChange?.(id, p);
  }

  const statusRing =
    status === "done"
      ? "0 0 0 2px var(--success-600), var(--shadow-pop)"
      : status === "error"
        ? "0 0 0 2px var(--danger-600), var(--shadow-pop)"
        : status === "running"
          ? "0 0 0 2px var(--brass-500), var(--shadow-pop)"
          : selected
            ? "0 0 0 2px var(--brass-500), var(--shadow-pop)"
            : "var(--shadow-pop)";

  return (
    <div
      className="bevel-out"
      style={{
        width: 230,
        borderLeft: `4px solid ${def.color}`,
        boxShadow: statusRing,
        transition: "box-shadow 200ms ease",
      }}
    >
      {def.inputs.map((input, i) => (
        <Handle
          key={input.id}
          id={input.id}
          type="target"
          position={Position.Left}
          style={{ top: def.inputs.length > 1 ? `${((i + 1) * 100) / (def.inputs.length + 1)}%` : "50%", background: def.color }}
        />
      ))}
      {def.outputs.map((output, i) => (
        <Handle
          key={output.id}
          id={output.id}
          type="source"
          position={Position.Right}
          style={{ top: def.outputs.length > 1 ? `${((i + 1) * 100) / (def.outputs.length + 1)}%` : "50%", background: def.color }}
        />
      ))}

      <div className={`${NODE_DRAG_HANDLE} flex items-center gap-1.5 px-2 py-1.5`} style={{ cursor: "grab", background: "var(--paper-50)" }}>
        <svg width="10" height="14" viewBox="0 0 10 14" fill={def.color} opacity={0.6}>
          <circle cx="2" cy="2" r="1.3" />
          <circle cx="2" cy="7" r="1.3" />
          <circle cx="2" cy="12" r="1.3" />
          <circle cx="7" cy="2" r="1.3" />
          <circle cx="7" cy="7" r="1.3" />
          <circle cx="7" cy="12" r="1.3" />
        </svg>
        <span className="text-xs font-semibold flex-1" style={{ color: def.color }}>
          {def.label}
        </span>
        {status === "done" && <span style={{ color: "var(--success-600)" }}>✓</span>}
        {status === "error" && <span style={{ color: "var(--danger-600)" }}>⚠</span>}
        {status === "running" && <span style={{ color: "var(--brass-500)" }}>●</span>}
      </div>

      <div className="p-2">
        {data.kind === "source" && (
          <select className="retro-select w-full text-xs" value={config.collection} onChange={(e) => patch({ collection: e.target.value })}>
            <option value="clients">Clients</option>
            <option value="policies">Policies</option>
            <option value="claims">Claims</option>
            <option value="debitNotes">Debit Notes</option>
            <option value="insurers">Insurers</option>
          </select>
        )}

        {data.kind === "code" && (
          <textarea
            className="retro-input w-full font-mono"
            style={{ fontSize: 10.5 }}
            rows={5}
            value={config.code}
            onChange={(e) => patch({ code: e.target.value })}
            spellCheck={false}
          />
        )}

        {data.kind === "if" && (
          <div className="flex flex-col gap-1">
            <FieldSelect value={config.field} onChange={(v) => patch({ field: v })} options={fields} />
            <select className="retro-select text-xs" value={config.operator} onChange={(e) => patch({ operator: e.target.value })}>
              <option value="equals">equals</option>
              <option value="contains">contains</option>
              <option value="gt">&gt;</option>
              <option value="lt">&lt;</option>
              <option value="isEmpty">is empty</option>
              <option value="isNotEmpty">is not empty</option>
            </select>
            <input className="retro-input text-xs" placeholder="value" value={config.value} onChange={(e) => patch({ value: e.target.value })} />
          </div>
        )}

        {data.kind === "and" && <FieldSelect value={config.key} onChange={(v) => patch({ key: v })} options={fields} />}

        {data.kind === "split" && (
          <input
            className="retro-input w-full text-xs"
            type="number"
            placeholder="first N"
            value={config.count}
            onChange={(e) => patch({ count: Number(e.target.value) })}
          />
        )}

        {data.kind === "arrange" && (
          <div className="flex gap-1">
            <div className="flex-1">
              <FieldSelect value={config.field} onChange={(v) => patch({ field: v })} options={fields} />
            </div>
            <select className="retro-select text-xs" value={config.direction} onChange={(e) => patch({ direction: e.target.value })}>
              <option value="asc">Asc</option>
              <option value="desc">Desc</option>
            </select>
          </div>
        )}

        {data.kind === "concatenate" && (
          <input className="retro-input w-full text-xs" placeholder="separator" value={config.separator} onChange={(e) => patch({ separator: e.target.value })} />
        )}

        {data.kind === "collate" && <FieldSelect value={config.field} onChange={(v) => patch({ field: v })} options={fields} />}

        {data.kind === "output" && <div className="text-xs" style={{ color: "var(--ink-600)" }}>Final result preview</div>}

        {data.result && (
          <div className="mt-1.5 pt-1.5 text-[10px] font-mono" style={{ borderTop: "1px solid var(--paper-100)" }}>
            {data.result.error ? (
              <span style={{ color: "var(--danger-600)" }}>⚠ {data.result.error}</span>
            ) : data.kind === "output" ? (
              <div style={{ color: "var(--ink-600)" }}>{summarize(data.result.outputs.__result)}</div>
            ) : (
              Object.entries(data.result.outputs).map(([k, v]) => (
                <div key={k} style={{ color: "var(--ink-600)" }}>
                  {def.outputs.length > 1 ? `${k}: ` : ""}
                  {summarize(v)}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
