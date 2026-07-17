"use client";

import { useEffect } from "react";
import { useTour } from "@/lib/store/useTour";
import { useWindows } from "@/lib/store/useWindows";
import { RetroButton } from "@/components/controls/Retro";
import * as screens from "@/lib/screens";
import { openDebitNote } from "@/components/underwriting/openDebitNote";

interface TourStep {
  title: string;
  body: string;
  onEnter: (openWindow: ReturnType<typeof useWindows.getState>["openWindow"]) => void;
}

const STEPS: TourStep[] = [
  {
    title: "Welcome to Simple DB Management",
    body:
      "This is a working recreation of the Smart Insure look and feel, wired up to real (demo) data and a real rating engine — not just mockup screenshots. Click Next to walk through the core flows.",
    onEnter: () => {},
  },
  {
    title: "Masters — reference data",
    body:
      "Clients, Insurers, Agents and Risk Classes all live here, editable just like the real system's List-Search + detail-form pattern. This is the Clients Master, opened for you.",
    onEnter: (openWindow) => screens.openClientsMaster(openWindow),
  },
  {
    title: "Underwriting — Policy + Debit Note",
    body:
      "Here's a real Debit Note for Acme Machinery's Motor policy. Switch to the Premium Schedule and Total Premium Details tabs — the rate, prorate and statutory levies (Training Levy, PHCF, Stamp Duty) are calculated live from the risk class's premium schedule, not hardcoded.",
    onEnter: (openWindow) => openDebitNote(openWindow, 1, "Renewal"),
  },
  {
    title: "Claims Registration",
    body:
      "Every business line — Motor, Marine, Miscellaneous, WIBA — has its own claim form matching the real tab structure. Try registering a Motor claim; if you pick a claim category that's already open on that policy, you'll see the same duplicate-category error the real system shows.",
    onEnter: (openWindow) => screens.openClaimRegistration(openWindow, "Motor"),
  },
  {
    title: "Search — the customer view",
    body:
      "This is the screen built directly from your original ask: search a client and see everything — their policies and full claims history — in one place. Try typing \"Datasync\" to see 9 years of real claim history on one motor policy.",
    onEnter: (openWindow) => screens.openClientPortfolioSearch(openWindow),
  },
  {
    title: "That's the tour",
    body:
      "Explore the rest from the top menu — System, Reconciliation and Reports are lighter-weight (representative, not the full ~30-report engine). Replay this tour anytime from Help → Take a Tour.",
    onEnter: () => {},
  },
];

export function TourOverlay() {
  const active = useTour((s) => s.active);
  const step = useTour((s) => s.step);
  const next = useTour((s) => s.next);
  const prev = useTour((s) => s.prev);
  const stop = useTour((s) => s.stop);
  const openWindow = useWindows((s) => s.openWindow);

  const current = STEPS[step];

  useEffect(() => {
    if (active && current) {
      current.onEnter(openWindow);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, step]);

  useEffect(() => {
    if (active && typeof window !== "undefined") {
      window.localStorage.setItem("sdm_tour_seen", "1");
    }
  }, [active]);

  if (!active || !current) return null;

  const isLast = step === STEPS.length - 1;

  return (
    <div
      className="fixed inset-0 flex items-end justify-center pb-10"
      style={{ zIndex: 20000, background: "rgba(0,0,0,0.25)" }}
    >
      <div className="bevel-out" style={{ width: 460 }}>
        <div className="retro-titlebar">
          <span>Guided Tour — Step {step + 1} of {STEPS.length}</span>
          <button className="retro-window-btn" onClick={stop}>
            X
          </button>
        </div>
        <div className="p-4 retro-panel">
          <div className="font-bold mb-2">{current.title}</div>
          <p className="text-sm mb-4">{current.body}</p>
          <div className="flex justify-between">
            <RetroButton onClick={stop}>Skip Tour</RetroButton>
            <div className="flex gap-2">
              <RetroButton onClick={prev} disabled={step === 0}>
                Back
              </RetroButton>
              <RetroButton onClick={isLast ? stop : next}>{isLast ? "Finish" : "Next"}</RetroButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
