"use client";

import { useMemo, useState } from "react";
import { useDb } from "@/lib/store/useDb";
import type { Client } from "@/lib/types";
import { RetroInput } from "@/components/controls/Retro";
import { useWindows } from "@/lib/store/useWindows";

export function ClientBrowsePopup({ windowId, onSelect }: { windowId: string; onSelect: (client: Client) => void }) {
  const clients = useDb((s) => s.clients);
  const closeWindow = useWindows((s) => s.closeWindow);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!query.trim()) return clients;
    const q = query.toLowerCase();
    return clients.filter((c) => c.clientName.toLowerCase().includes(q) || (c.pin ?? "").toLowerCase().includes(q));
  }, [clients, query]);

  return (
    <div className="flex flex-col h-full">
      <div className="p-2 flex items-center gap-2 border-b" style={{ borderColor: "var(--panel-shadow)" }}>
        <span className="field-label">Client Name:</span>
        <RetroInput autoFocus className="flex-1" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="-KE- to filter..." />
      </div>
      <div className="flex-1 overflow-auto bevel-in m-2">
        <table className="retro-grid">
          <thead>
            <tr>
              <th>Client Name</th>
              <th>Town</th>
              <th>PIN</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr
                key={c.id}
                onDoubleClick={() => {
                  onSelect(c);
                  closeWindow(windowId);
                }}
              >
                <td>{c.clientName}</td>
                <td>{c.town}</td>
                <td>{c.pin}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="retro-statusbar">
        <span className="segment">{filtered.length} records found</span>
        <span className="segment">Double-click a row to select</span>
      </div>
    </div>
  );
}
