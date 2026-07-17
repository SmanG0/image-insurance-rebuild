import type { useWindows } from "@/lib/store/useWindows";
import { ComingSoonPanel } from "./ComingSoonPanel";

export interface MenuNode {
  label: string;
  action?: () => void;
  children?: MenuNode[];
}

type OpenWindowFn = ReturnType<typeof useWindows.getState>["openWindow"];

let comingSoonCounter = 0;

function placeholder(label: string, openWindow: OpenWindowFn): MenuNode {
  return {
    label,
    action: () => {
      const id = `coming-soon-${comingSoonCounter++}`;
      openWindow({
        id,
        title: label,
        width: 420,
        height: 260,
        content: <ComingSoonPanel feature={label} />,
      });
    },
  };
}

/**
 * Every primary screen now lives on its own full-page route (Masters,
 * Underwriting, Claims, Reports, System, Automations) rather than opening
 * as an MDI window — `navigate` pushes to that route. Genuinely transient
 * popups (browse dialogs, print previews, sub-policy entry) still render
 * as small floating windows *within* those pages via each page's own
 * WindowHost, which is the "some things stay small windows" half of this.
 * The handful of items with no real screen behind them yet still open a
 * small window (via `openWindow`) so clicking them goes somewhere real,
 * instead of firing a bare browser alert().
 */
export function buildMenu(navigate: (path: string) => void, startTour: () => void, openWindow: OpenWindowFn): MenuNode[] {
  return [
    {
      label: "System",
      children: [
        { label: "Company Setup", action: () => navigate("/system") },
        { label: "User Roles", action: () => navigate("/system") },
        { label: "Utilities", action: () => navigate("/system") },
      ],
    },
    {
      label: "Masters",
      action: () => navigate("/masters"),
    },
    {
      label: "Underwriting",
      action: () => navigate("/underwriting"),
    },
    {
      label: "Certificates",
      action: () => navigate("/certificates"),
    },
    {
      label: "Claims",
      action: () => navigate("/claims"),
    },
    {
      label: "Accounts",
      action: () => navigate("/accounting"),
    },
    {
      label: "Reconciliation",
      action: () => navigate("/reconciliation"),
    },
    {
      label: "Reports",
      action: () => navigate("/reports"),
    },
    {
      label: "Automations",
      action: () => navigate("/automations"),
    },
    {
      label: "Help",
      children: [
        { label: "Take a Tour", action: startTour },
        placeholder("About Simple DB Management", openWindow),
      ],
    },
  ];
}
