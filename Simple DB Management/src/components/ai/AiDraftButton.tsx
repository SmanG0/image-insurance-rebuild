"use client";

import { useState } from "react";
import { RetroButton } from "@/components/controls/Retro";

interface AiDraftButtonProps {
  context: Record<string, unknown> & { kind: string };
  onDraft: (text: string) => void;
  label?: string;
}

export function AiDraftButton({ context, onDraft, label = "Draft with AI" }: AiDraftButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(context),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "AI draft failed.");
        return;
      }
      onDraft(data.text as string);
    } catch {
      setError("Could not reach the AI service.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="inline-flex items-center gap-2">
      <RetroButton onClick={handleClick} disabled={loading} className="inline-flex items-center gap-1.5">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3 L13.8 8.4 L19 10 L13.8 11.6 L12 17 L10.2 11.6 L5 10 L10.2 8.4 Z" />
          <path d="M19 3.5 L19.7 5.5 L21.5 6 L19.7 6.5 L19 8.5 L18.3 6.5 L16.5 6 L18.3 5.5 Z" />
        </svg>
        {loading ? "Drafting…" : label}
      </RetroButton>
      {error && <span className="text-xs" style={{ color: "var(--danger-600)" }}>{error}</span>}
    </div>
  );
}
