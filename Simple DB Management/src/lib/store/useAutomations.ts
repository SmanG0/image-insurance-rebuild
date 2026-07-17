import { create } from "zustand";

export interface RunLogEntry {
  timestamp: string;
  level: "info" | "flag" | "ai" | "error";
  message: string;
}

export interface AutomationDef {
  id: string;
  name: string;
  triggerLabel: string;
  description: string;
  usesAi: boolean;
}

export const AUTOMATIONS: AutomationDef[] = [
  {
    id: "renewal-reminders",
    name: "Renewal Reminders",
    triggerLabel: "Nightly at 06:00",
    description: "Finds policies expiring within 30 days and drafts a renewal letter for each with AI.",
    usesAi: true,
  },
  {
    id: "duplicate-detector",
    name: "Duplicate Client Detector",
    triggerLabel: "On client saved",
    description: "Fuzzy-matches client name/PIN/phone across the client list and flags likely duplicates.",
    usesAi: false,
  },
  {
    id: "stale-review-flag",
    name: "Stale Policy Review Flag",
    triggerLabel: "Weekly, Monday",
    description: "Flags active policies that haven't been reviewed/renewed in 2+ years.",
    usesAi: false,
  },
  {
    id: "claim-document-nudge",
    name: "Claim Document Nudge",
    triggerLabel: "On claim pending",
    description: "Checks required documents against what's on file for pending claims and AI-drafts a nudge for what's missing.",
    usesAi: true,
  },
];

interface AutomationsState {
  enabled: Record<string, boolean>;
  logs: Record<string, RunLogEntry[]>;
  toggle: (id: string) => void;
  appendLog: (id: string, entry: RunLogEntry) => void;
  clearLog: (id: string) => void;
}

export const useAutomations = create<AutomationsState>((set) => ({
  enabled: Object.fromEntries(AUTOMATIONS.map((a) => [a.id, true])),
  logs: {},
  toggle: (id) => set((s) => ({ enabled: { ...s.enabled, [id]: !s.enabled[id] } })),
  appendLog: (id, entry) =>
    set((s) => ({ logs: { ...s.logs, [id]: [...(s.logs[id] ?? []), entry] } })),
  clearLog: (id) => set((s) => ({ logs: { ...s.logs, [id]: [] } })),
}));
