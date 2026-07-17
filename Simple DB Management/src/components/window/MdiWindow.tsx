"use client";

import { useRef, useState } from "react";
import type { WindowInstance } from "@/lib/store/useWindows";
import { useWindows } from "@/lib/store/useWindows";

interface MdiWindowProps {
  win: WindowInstance;
  isTopmost: boolean;
}

type ResizeDir = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

const MIN_W = 320;
const MIN_H = 200;

const EDGE_CURSOR: Record<ResizeDir, string> = {
  n: "ns-resize",
  s: "ns-resize",
  e: "ew-resize",
  w: "ew-resize",
  ne: "nesw-resize",
  sw: "nesw-resize",
  nw: "nwse-resize",
  se: "nwse-resize",
};

export function MdiWindow({ win, isTopmost }: MdiWindowProps) {
  const closeWindow = useWindows((s) => s.closeWindow);
  const focusWindow = useWindows((s) => s.focusWindow);
  const minimizeWindow = useWindows((s) => s.minimizeWindow);
  const moveWindow = useWindows((s) => s.moveWindow);
  const resizeWindow = useWindows((s) => s.resizeWindow);

  const dragState = useRef<{ startX: number; startY: number; originX: number; originY: number } | null>(
    null
  );
  const resizeState = useRef<{
    startX: number;
    startY: number;
    originW: number;
    originH: number;
    originX: number;
    originY: number;
    dir: ResizeDir;
  } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [resizeDir, setResizeDir] = useState<ResizeDir | null>(null);

  if (win.minimized) return null;

  function onTitleMouseDown(e: React.MouseEvent) {
    focusWindow(win.id);
    dragState.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: win.x,
      originY: win.y,
    };
    setDragging(true);

    function onMove(ev: MouseEvent) {
      if (!dragState.current) return;
      const dx = ev.clientX - dragState.current.startX;
      const dy = ev.clientY - dragState.current.startY;
      moveWindow(win.id, Math.max(0, dragState.current.originX + dx), Math.max(0, dragState.current.originY + dy));
    }
    function onUp() {
      setDragging(false);
      dragState.current = null;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    }
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }

  function onResizeMouseDown(e: React.MouseEvent, dir: ResizeDir) {
    e.stopPropagation();
    focusWindow(win.id);
    resizeState.current = {
      startX: e.clientX,
      startY: e.clientY,
      originW: win.width,
      originH: win.height,
      originX: win.x,
      originY: win.y,
      dir,
    };
    setResizeDir(dir);

    function onMove(ev: MouseEvent) {
      const s = resizeState.current;
      if (!s) return;
      const dx = ev.clientX - s.startX;
      const dy = ev.clientY - s.startY;

      let width = s.originW;
      let height = s.originH;
      let x = s.originX;
      let y = s.originY;

      if (s.dir.includes("e")) width = Math.max(MIN_W, s.originW + dx);
      if (s.dir.includes("s")) height = Math.max(MIN_H, s.originH + dy);
      if (s.dir.includes("w")) {
        width = Math.max(MIN_W, s.originW - dx);
        x = s.originX + (s.originW - width);
      }
      if (s.dir.includes("n")) {
        height = Math.max(MIN_H, s.originH - dy);
        y = s.originY + (s.originH - height);
      }

      resizeWindow(win.id, width, height, x, y);
    }
    function onUp() {
      setResizeDir(null);
      resizeState.current = null;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    }
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }

  return (
    <div
      className="bevel-out absolute flex flex-col overflow-hidden mdi-window-enter"
      style={{
        left: win.x,
        top: win.y,
        width: win.width,
        height: win.height,
        zIndex: win.zIndex,
        boxShadow: "var(--shadow-window)",
      }}
      onMouseDown={() => focusWindow(win.id)}
      data-tour={`window-${win.id}`}
    >
      <div
        className={`retro-titlebar ${isTopmost ? "" : "inactive"}`}
        style={{ cursor: dragging ? "grabbing" : "grab", flexShrink: 0 }}
        onMouseDown={onTitleMouseDown}
      >
        <span className="truncate font-display">{win.title}</span>
        <div className="flex gap-[2px]">
          <button
            className="retro-window-btn"
            title="Minimize"
            onMouseDown={(e) => e.stopPropagation()}
            onClick={() => minimizeWindow(win.id)}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M5 12 H19" />
            </svg>
          </button>
          <button
            className="retro-window-btn"
            title="Close"
            onMouseDown={(e) => e.stopPropagation()}
            onClick={() => closeWindow(win.id)}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6 L18 18 M18 6 L6 18" />
            </svg>
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-auto retro-panel min-w-0 min-h-0">{win.content}</div>

      {/* Edge resize strips */}
      <div onMouseDown={(e) => onResizeMouseDown(e, "n")} style={{ position: "absolute", top: 0, left: 8, right: 8, height: 5, cursor: EDGE_CURSOR.n }} />
      <div onMouseDown={(e) => onResizeMouseDown(e, "s")} style={{ position: "absolute", bottom: 0, left: 8, right: 8, height: 5, cursor: EDGE_CURSOR.s }} />
      <div onMouseDown={(e) => onResizeMouseDown(e, "w")} style={{ position: "absolute", left: 0, top: 8, bottom: 8, width: 5, cursor: EDGE_CURSOR.w }} />
      <div onMouseDown={(e) => onResizeMouseDown(e, "e")} style={{ position: "absolute", right: 0, top: 8, bottom: 8, width: 5, cursor: EDGE_CURSOR.e }} />
      {/* Corner resize handles */}
      <div onMouseDown={(e) => onResizeMouseDown(e, "nw")} style={{ position: "absolute", top: 0, left: 0, width: 10, height: 10, cursor: EDGE_CURSOR.nw }} />
      <div onMouseDown={(e) => onResizeMouseDown(e, "ne")} style={{ position: "absolute", top: 0, right: 0, width: 10, height: 10, cursor: EDGE_CURSOR.ne }} />
      <div onMouseDown={(e) => onResizeMouseDown(e, "sw")} style={{ position: "absolute", bottom: 0, left: 0, width: 10, height: 10, cursor: EDGE_CURSOR.sw }} />
      <div
        onMouseDown={(e) => onResizeMouseDown(e, "se")}
        style={{ position: "absolute", bottom: 0, right: 0, width: 14, height: 14, cursor: EDGE_CURSOR.se }}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" style={{ position: "absolute", bottom: 0, right: 0 }}>
          <path d="M12 2L2 12 M12 6L6 12 M12 10L10 12" stroke="var(--ink-400)" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      </div>

      {resizeDir && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 99999,
            cursor: EDGE_CURSOR[resizeDir],
          }}
        />
      )}
    </div>
  );
}
