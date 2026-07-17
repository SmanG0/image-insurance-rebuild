"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { RetroInput } from "@/components/controls/Retro";

export interface LookupColumn<T> {
  key: string;
  label: string;
  width?: number;
  render?: (record: T) => ReactNode;
}

export function LookupListView<T>({
  records,
  columns,
  searchKeys,
  title,
}: {
  records: T[];
  columns: LookupColumn<T>[];
  searchKeys: (keyof T)[];
  title: string;
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!query.trim()) return records;
    const q = query.toLowerCase();
    return records.filter((r) => searchKeys.some((k) => String(r[k] ?? "").toLowerCase().includes(q)));
  }, [records, query, searchKeys]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 p-2 border-b" style={{ borderColor: "var(--panel-shadow)" }}>
        <span className="field-label font-bold">{title}</span>
        <span className="flex-1" />
        <span className="field-label">Search:</span>
        <RetroInput placeholder="Type to filter..." value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="flex-1 overflow-auto bevel-in m-2">
        <table className="retro-grid">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} style={{ width: c.width }}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={i}>
                {columns.map((c) => (
                  <td key={c.key}>{c.render ? c.render(r) : String((r as Record<string, unknown>)[c.key] ?? "")}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="retro-statusbar">
        <span className="segment">{filtered.length} records found</span>
      </div>
    </div>
  );
}
