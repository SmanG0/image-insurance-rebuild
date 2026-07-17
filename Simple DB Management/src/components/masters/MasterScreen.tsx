"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Toolbar } from "@/components/window/Toolbar";
import { FormCaption, RetroButton, RetroInput } from "@/components/controls/Retro";

export interface MasterColumn<T> {
  key: string;
  label: string;
  width?: number;
  render?: (record: T) => ReactNode;
}

export interface MasterScreenProps<T extends { id: number }> {
  title: string;
  records: T[];
  columns: MasterColumn<T>[];
  renderForm: (record: T, editing: boolean, onChange: (patch: Partial<T>) => void) => ReactNode;
  emptyRecord: () => Omit<T, "id">;
  /** Record has id === -1 when it's a brand-new, unsaved record. */
  onSave: (record: T) => void;
  onDelete?: (id: number) => void;
  searchKeys: (keyof T)[];
  recordLabel: (record: T) => string;
}

export function MasterScreen<T extends { id: number }>({
  title,
  records,
  columns,
  renderForm,
  emptyRecord,
  onSave,
  onDelete,
  searchKeys,
  recordLabel,
}: MasterScreenProps<T>) {
  const [mode, setMode] = useState<"list" | "detail">("list");
  const [query, setQuery] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<T | null>(null);
  const [isNew, setIsNew] = useState(false);

  const filtered = useMemo(() => {
    if (!query.trim()) return records;
    const q = query.toLowerCase();
    return records.filter((r) => searchKeys.some((k) => String(r[k] ?? "").toLowerCase().includes(q)));
  }, [records, query, searchKeys]);

  const current = draft ?? filtered[currentIndex] ?? null;

  function openDetail(index: number) {
    setCurrentIndex(index);
    setDraft(null);
    setIsNew(false);
    setEditing(false);
    setMode("detail");
  }

  function startNew() {
    setDraft({ ...(emptyRecord() as T), id: -1 });
    setIsNew(true);
    setEditing(true);
    setMode("detail");
  }

  function startEdit() {
    if (!current) return;
    setDraft({ ...current });
    setEditing(true);
  }

  function saveDraft() {
    if (!draft) return;
    onSave(draft);
    setEditing(false);
    setIsNew(false);
    setDraft(null);
    setMode("list");
  }

  function cancelDraft() {
    setEditing(false);
    setIsNew(false);
    setDraft(null);
    if (isNew) setMode("list");
  }

  function move(delta: number) {
    if (editing) return;
    const next = Math.max(0, Math.min(filtered.length - 1, currentIndex + delta));
    openDetail(next);
  }

  if (mode === "list") {
    return (
      <div className="flex flex-col h-full">
        <FormCaption>{title}</FormCaption>
        <div className="flex items-center gap-2 p-2 border-b" style={{ borderColor: "var(--panel-shadow)" }}>
          <span className="field-label">Search:</span>
          <RetroInput
            className="flex-1"
            placeholder="Type to filter..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <RetroButton onClick={startNew}>New Record</RetroButton>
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
                <tr key={r.id} onDoubleClick={() => openDetail(i)} onClick={() => openDetail(i)}>
                  {columns.map((c) => (
                    <td key={c.key}>{c.render ? c.render(r) : String((r as Record<string, unknown>)[c.key] ?? "")}</td>
                  ))}
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={columns.length} className="text-center py-4 text-gray-500">
                    No records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="retro-statusbar">
          <span className="segment">{filtered.length} records found</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <FormCaption>{title}</FormCaption>
      <Toolbar
        onSearch={() => setMode("list")}
        onEdit={!editing ? startEdit : undefined}
        onSave={editing ? saveDraft : undefined}
        onCancel={editing ? cancelDraft : undefined}
        onDelete={onDelete && current && !editing ? () => onDelete(current.id) : undefined}
        onFirst={() => move(-currentIndex)}
        onPrev={() => move(-1)}
        onNext={() => move(1)}
        onLast={() => move(filtered.length)}
        onClose={!editing ? () => setMode("list") : undefined}
        editing={editing}
      />
      <div className="flex-1 overflow-auto p-3">
        {current ? (
          renderForm(current, editing, (patch) => setDraft((d) => (d ? { ...d, ...patch } : d)))
        ) : (
          <div className="text-gray-500 p-4">No record selected.</div>
        )}
      </div>
      <div className="retro-statusbar">
        <span className="segment">{current ? recordLabel(current) : ""}</span>
        <span className="segment">{editing ? "Edit Record" : "Browse"}</span>
      </div>
    </div>
  );
}
