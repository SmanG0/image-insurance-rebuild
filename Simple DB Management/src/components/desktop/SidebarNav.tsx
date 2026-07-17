"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import type { MenuNode } from "./menuConfig";

const ICONS: Record<string, ReactNode> = {
  System: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6V21a2 2 0 1 1-4 0v-.2a1.7 1.7 0 0 0-1.1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H3a2 2 0 1 1 0-4h.2a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.6V3a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.6 1H21a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.6 1z" />
    </svg>
  ),
  Masters: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="5" rx="8" ry="3" />
      <path d="M4 5 V19 C4 20.7 7.6 22 12 22 C16.4 22 20 20.7 20 19 V5" />
      <path d="M4 12 C4 13.7 7.6 15 12 15 C16.4 15 20 13.7 20 12" />
    </svg>
  ),
  Underwriting: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 3 H6 a2 2 0 0 0 -2 2 V19 a2 2 0 0 0 2 2 H18 a2 2 0 0 0 2 -2 V9 Z" />
      <path d="M14 3 V9 H20" />
      <path d="M8 13 H16 M8 17 H13" />
    </svg>
  ),
  Claims: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2 L20 6 V11 C20 16 16.6 20.4 12 22 C7.4 20.4 4 16 4 11 V6 Z" />
      <path d="M9.5 12 L11.3 13.8 L14.8 10.2" />
    </svg>
  ),
  Reconciliation: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 3 V17 M6 17 L2.5 13 M6 17 L9.5 13" />
      <path d="M18 21 V7 M18 7 L14.5 11 M18 7 L21.5 11" />
    </svg>
  ),
  Reports: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20 V10 M10 20 V4 M16 20 V13 M22 20 H2" />
    </svg>
  ),
  Automations: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 2 L4 14 H11 L10 22 L20 9 H13 Z" />
    </svg>
  ),
  Help: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M9.3 9.2 a2.7 2.7 0 1 1 3.9 2.4 c-.9.5-1.2.9-1.2 1.9" />
      <circle cx="12" cy="17" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  ),
};

function SidebarItem({ node, depth = 0 }: { node: MenuNode; depth?: number }) {
  const [open, setOpen] = useState(false);
  const hasChildren = !!node.children?.length;

  return (
    <div>
      <div
        onClick={() => (hasChildren ? setOpen((v) => !v) : node.action?.())}
        className="flex items-center gap-2.5 rounded-lg cursor-pointer select-none"
        style={{
          padding: depth === 0 ? "8px 10px" : "6px 10px 6px 34px",
          margin: "1px 8px",
          color: depth === 0 ? "#dbe2ef" : "#aab4c9",
          fontSize: depth === 0 ? 13 : 12.5,
          fontWeight: depth === 0 ? 500 : 400,
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = "var(--shell-700)")}
        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
      >
        {depth === 0 && <span style={{ color: "var(--brass-500)", flexShrink: 0 }}>{ICONS[node.label]}</span>}
        <span className="flex-1 truncate">{node.label}</span>
        {hasChildren && (
          <svg
            width="11"
            height="11"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ transform: open ? "rotate(90deg)" : undefined, transition: "transform 120ms ease", flexShrink: 0 }}
          >
            <path d="M9 6 L15 12 L9 18" />
          </svg>
        )}
      </div>
      {hasChildren && open && (
        <div>
          {node.children!.map((child) => (
            <SidebarItem key={child.label} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function SidebarNav({ menu, collapsed }: { menu: MenuNode[]; collapsed: boolean }) {
  return (
    <div
      className="flex flex-col h-full flex-shrink-0 overflow-hidden"
      style={{
        width: collapsed ? 0 : 208,
        background: "var(--shell-900)",
        borderRight: collapsed ? "none" : "1px solid var(--shell-line)",
        transition: "width 140ms ease",
      }}
    >
      <div className="flex items-center gap-2 px-3 flex-shrink-0" style={{ width: 208, height: 44, borderBottom: "1px solid var(--shell-line)" }}>
        <span className="font-display font-semibold" style={{ fontSize: 15, color: "#fff", letterSpacing: "0.01em" }}>
          IIB
        </span>
        <span className="text-[10px] uppercase tracking-wide" style={{ color: "var(--brass-500)" }}>
          Ledger
        </span>
      </div>
      <div className="flex-1 overflow-auto py-2" style={{ width: 208 }}>
        {menu.map((node) => (
          <SidebarItem key={node.label} node={node} />
        ))}
      </div>
    </div>
  );
}
