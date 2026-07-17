"use client";

import { useDevRef } from "@/lib/store/useDevRef";
import { resolveScreenSpec } from "./registry";

/**
 * Floating panel shown (only in Dev Reference mode) on each module screen,
 * listing the legacy form(s) and v2 schema table(s) the screen implements.
 */
export function DevRefOverlay({ moduleSlug, screenKey }: { moduleSlug: string; screenKey?: string }) {
  const enabled = useDevRef((s) => s.enabled);
  if (!enabled) return null;

  const spec = resolveScreenSpec(moduleSlug, screenKey);
  if (!spec) return null;

  return (
    <div
      className="absolute z-40 rounded-lg shadow-lg text-[11.5px] overflow-hidden"
      style={{
        right: 14,
        bottom: 14,
        width: 320,
        background: "var(--shell-900)",
        color: "#dbe2ef",
        border: "1px solid var(--shell-line)",
      }}
    >
      <div
        className="px-3 py-1.5 font-semibold uppercase tracking-wide flex items-center gap-2"
        style={{ fontSize: 10.5, background: "var(--shell-700)", color: "#fff", borderBottom: "1px solid var(--shell-line)" }}
      >
        <span style={{ color: "var(--brass-500)" }}>◆</span> Dev Reference — {moduleSlug}
      </div>
      <div className="px-3 py-2 space-y-2">
        <div>
          <div style={{ color: "var(--ink-400)" }} className="mb-0.5 uppercase text-[9.5px] tracking-wide">
            Legacy form(s)
          </div>
          <div className="font-mono leading-snug" style={{ color: "#f0d9a8" }}>
            {spec.legacyForms.join(", ")}
          </div>
        </div>
        <div>
          <div style={{ color: "var(--ink-400)" }} className="mb-0.5 uppercase text-[9.5px] tracking-wide">
            v2 schema table(s)
          </div>
          <div className="font-mono leading-snug" style={{ color: "#a8d5f0" }}>
            {spec.v2Tables.join(", ")}
          </div>
        </div>
        {spec.notes && (
          <div style={{ color: "#c3cbdc" }} className="leading-snug pt-1" >
            {spec.notes}
          </div>
        )}
      </div>
    </div>
  );
}
