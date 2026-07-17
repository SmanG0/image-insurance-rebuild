"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { WindowHost } from "@/components/window/WindowHost";
import { DevRefOverlay } from "@/components/devref/DevRefOverlay";
import { useDevRef } from "@/lib/store/useDevRef";

export interface PageNavItem {
  key: string;
  label: string;
  content: ReactNode;
}

export interface PageNavSection {
  label: string;
  items: PageNavItem[];
}

/**
 * Shared shell for the standalone module pages (Masters/Underwriting/Claims/
 * Reports/System) — a persistent left sidebar (not a dropdown menu, not a
 * hidden drawer) so the module's flow is visible the moment you land on the
 * page, plus a full-height content area. Any popups the active screen opens
 * (browse dialogs, sub-policy popups, print previews) render via the
 * WindowHost mounted here, as small floating windows over the page.
 */
export function AppPageShell({
  title,
  sections,
  defaultKey,
}: {
  title: string;
  sections: PageNavSection[];
  defaultKey: string;
}) {
  const [activeKey, setActiveKey] = useState(defaultKey);
  const [railCollapsed, setRailCollapsed] = useState(false);
  const devRefEnabled = useDevRef((s) => s.enabled);
  const toggleDevRef = useDevRef((s) => s.toggle);
  const moduleSlug = title.toLowerCase().split(" ")[0];

  const activeItem = sections.flatMap((s) => s.items).find((i) => i.key === activeKey);

  return (
    <div className="h-screen w-screen flex overflow-hidden relative" style={{ background: "var(--paper-0)" }}>
      <div
        className="flex flex-col flex-shrink-0 overflow-hidden transition-all"
        style={{ width: railCollapsed ? 0 : 248, background: "var(--shell-900)", borderRight: railCollapsed ? "none" : "1px solid var(--shell-line)" }}
      >
        <div className="flex items-center gap-2 px-3 flex-shrink-0" style={{ height: 44, borderBottom: "1px solid var(--shell-line)" }}>
          <Link href="/" className="flex items-center justify-center rounded" style={{ width: 24, height: 24, color: "#dbe2ef" }} title="Back to Desktop">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12 H5 M11 6 L5 12 L11 18" />
            </svg>
          </Link>
          <span className="font-display font-semibold flex-1 truncate" style={{ color: "#fff", fontSize: 13.5 }}>
            {title}
          </span>
        </div>
        <div className="flex-1 overflow-auto py-2" style={{ width: 248 }}>
          {sections.map((section) => (
            <div key={section.label} className="mb-3">
              <div className="px-3 mb-1 text-[10.5px] font-semibold uppercase tracking-wide" style={{ color: "var(--ink-400)" }}>
                {section.label}
              </div>
              {section.items.map((item) => (
                <div
                  key={item.key}
                  onClick={() => setActiveKey(item.key)}
                  className="mx-2 px-2.5 py-1.5 rounded-lg cursor-pointer text-[13px]"
                  style={{
                    color: activeKey === item.key ? "#fff" : "#c3cbdc",
                    background: activeKey === item.key ? "var(--shell-700)" : "transparent",
                    borderLeft: activeKey === item.key ? "2px solid var(--brass-500)" : "2px solid transparent",
                    fontWeight: activeKey === item.key ? 600 : 400,
                  }}
                >
                  {item.label}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <div
          className="flex items-center px-2 flex-shrink-0"
          style={{ height: 32, background: "var(--paper-50)", borderBottom: "1px solid var(--paper-200)" }}
        >
          <button
            onClick={() => setRailCollapsed((v) => !v)}
            className="flex items-center justify-center rounded"
            style={{ width: 22, height: 22, color: "var(--ink-600)" }}
            title={railCollapsed ? "Show navigation" : "Hide navigation"}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <path d="M9 4 V20" />
              {railCollapsed ? <path d="M11 9 L14 12 L11 15" /> : <path d="M14 9 L11 12 L14 15" />}
            </svg>
          </button>
          <span className="ml-2 text-xs" style={{ color: "var(--ink-600)" }}>
            {activeItem?.label}
          </span>
          <button
            onClick={toggleDevRef}
            className="ml-auto flex items-center gap-1 rounded px-2 py-0.5 text-[11px]"
            style={{
              color: devRefEnabled ? "#fff" : "var(--ink-600)",
              background: devRefEnabled ? "var(--shell-700)" : "transparent",
              border: "1px solid var(--paper-200)",
            }}
            title="Show/hide the legacy-form and v2-schema mapping for each screen"
          >
            <span style={{ color: "var(--brass-500)" }}>◆</span> Dev Reference
          </button>
        </div>
        <div className="flex-1 relative overflow-hidden min-h-0">
          <div className="absolute inset-0">
            {activeItem?.content}
            <WindowHost />
            <DevRefOverlay moduleSlug={moduleSlug} screenKey={activeKey} />
          </div>
        </div>
      </div>
    </div>
  );
}
