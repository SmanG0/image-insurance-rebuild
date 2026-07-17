"use client";

import { useRef, useState } from "react";
import type { ReactNode } from "react";

/**
 * Bottom panel that can be dragged taller/shorter from its top edge, or
 * collapsed to a thin strip (or fully hidden) with the chevron button.
 */
export function CollapsiblePanel({
  title,
  children,
  defaultCollapsed = false,
}: {
  title: string;
  children: ReactNode;
  defaultCollapsed?: boolean;
}) {
  const [height, setHeight] = useState(220);
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const dragState = useRef<{ startY: number; startHeight: number } | null>(null);

  function onDragHandleMouseDown(e: React.MouseEvent) {
    dragState.current = { startY: e.clientY, startHeight: height };
    function onMove(ev: MouseEvent) {
      if (!dragState.current) return;
      const dy = dragState.current.startY - ev.clientY;
      setHeight(Math.min(560, Math.max(80, dragState.current.startHeight + dy)));
    }
    function onUp() {
      dragState.current = null;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    }
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }

  return (
    <div
      className="flex flex-col border-t"
      style={{ borderColor: "var(--paper-200)", height: collapsed ? 34 : height, transition: collapsed ? "height 120ms ease" : undefined }}
    >
      {!collapsed && <div onMouseDown={onDragHandleMouseDown} className="h-1.5 cursor-ns-resize" style={{ background: "var(--paper-100)" }} />}
      <div className="flex items-center justify-between px-3 py-1.5" style={{ background: "var(--paper-50)" }}>
        <span className="text-xs font-semibold" style={{ color: "var(--ink-600)" }}>
          {title}
        </span>
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="text-xs px-2 py-0.5 rounded"
          style={{ color: "var(--ink-600)" }}
          title={collapsed ? "Expand" : "Collapse"}
        >
          {collapsed ? "▲" : "▼"}
        </button>
      </div>
      {!collapsed && <div className="flex-1 overflow-auto">{children}</div>}
    </div>
  );
}
