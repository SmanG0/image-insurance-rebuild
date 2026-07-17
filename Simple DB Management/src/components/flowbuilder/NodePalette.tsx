"use client";

import { NODE_DEFS } from "@/lib/flowbuilder/nodeDefs";
import type { NodeKind } from "@/lib/flowbuilder/types";

const PALETTE_ORDER: NodeKind[] = ["source", "code", "if", "and", "split", "arrange", "concatenate", "collate", "output"];

export function NodePalette() {
  function onDragStart(e: React.DragEvent, kind: NodeKind) {
    e.dataTransfer.setData("application/flow-node-kind", kind);
    e.dataTransfer.effectAllowed = "move";
  }

  return (
    <div className="flex flex-col gap-1.5 p-2 overflow-auto">
      <div className="text-[11px] font-semibold uppercase tracking-wide mb-1" style={{ color: "var(--ink-600)" }}>
        Drag onto canvas
      </div>
      {PALETTE_ORDER.map((kind) => {
        const def = NODE_DEFS[kind];
        return (
          <div
            key={kind}
            draggable
            onDragStart={(e) => onDragStart(e, kind)}
            className="bevel-out p-2 cursor-grab"
            style={{ borderLeft: `4px solid ${def.color}` }}
            title={def.description}
          >
            <div className="text-xs font-semibold" style={{ color: def.color }}>
              {def.label}
            </div>
            <div className="text-[10px]" style={{ color: "var(--ink-600)" }}>
              {def.description}
            </div>
          </div>
        );
      })}
    </div>
  );
}
