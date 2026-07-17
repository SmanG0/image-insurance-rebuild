"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTour } from "@/lib/store/useTour";
import { useWindows } from "@/lib/store/useWindows";
import { buildMenu } from "./menuConfig";
import { SidebarNav } from "./SidebarNav";
import { StatusBar } from "./StatusBar";
import { WindowHost } from "@/components/window/WindowHost";
import { TourOverlay } from "@/components/onboarding/TourOverlay";
import { HomeDashboard } from "./HomeDashboard";

export function Desktop() {
  const startTour = useTour((s) => s.start);
  const openWindow = useWindows((s) => s.openWindow);
  const hasOpenWindows = useWindows((s) => s.windows.length > 0);
  const router = useRouter();
  const [navCollapsed, setNavCollapsed] = useState(false);

  const menu = buildMenu((path) => router.push(path), startTour, openWindow);

  useEffect(() => {
    const seen = window.localStorage.getItem("sdm_tour_seen");
    if (!seen) {
      const id = setTimeout(() => startTour(), 500);
      return () => clearTimeout(id);
    }
  }, [startTour]);

  return (
    <div className="h-screen w-screen flex overflow-hidden relative">
      <SidebarNav menu={menu} collapsed={navCollapsed} />
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <div className="flex items-center px-2 flex-shrink-0" style={{ height: 30, background: "var(--paper-50)", borderBottom: "1px solid var(--paper-200)" }}>
          <button
            onClick={() => setNavCollapsed((v) => !v)}
            className="flex items-center justify-center rounded"
            style={{ width: 22, height: 22, color: "var(--ink-600)" }}
            title={navCollapsed ? "Show navigation" : "Hide navigation"}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <path d="M9 4 V20" />
              {navCollapsed ? <path d="M11 9 L14 12 L11 15" /> : <path d="M14 9 L11 12 L14 15" />}
            </svg>
          </button>
        </div>
        <div className="flex-1 relative overflow-hidden" style={{ background: "var(--paper-0)" }}>
          {!hasOpenWindows && <HomeDashboard />}
          <WindowHost />
        </div>
        <StatusBar />
      </div>
      <TourOverlay />
    </div>
  );
}
