"use client";

import { useMemo, useState } from "react";
import { useDb } from "@/lib/store/useDb";
import { todayISO } from "@/lib/calculations/dateMath";
import { computeExecutiveMetrics, type ConcentrationSlice } from "@/lib/calculations/executiveMetrics";

const USD_PER_KES = 1 / 130;

type Currency = "KES" | "USD";

/** Abbreviated executive-style money format (e.g. "KES 486.0M", "$3.7M") — the
 * precise decimal formatMoney() used on operational screens reads as clutter
 * at this scale and was wrapping awkwardly in the stat tiles. */
function formatExecMoney(amountKes: number, currency: Currency): string {
  const amount = currency === "USD" ? amountKes * USD_PER_KES : amountKes;
  const prefix = currency === "USD" ? "$" : "KES ";
  const abs = Math.abs(amount);
  if (abs >= 1_000_000) return `${prefix}${(amount / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${prefix}${(amount / 1_000).toFixed(1)}K`;
  return `${prefix}${amount.toFixed(0)}`;
}

function CurrencyToggle({ value, onChange }: { value: Currency; onChange: (c: Currency) => void }) {
  return (
    <div className="inline-flex rounded-lg overflow-hidden" style={{ border: "1px solid var(--paper-200)" }}>
      {(["KES", "USD"] as Currency[]).map((c) => (
        <button
          key={c}
          onClick={() => onChange(c)}
          className="px-2.5 py-1 text-[11px] font-semibold"
          style={{
            background: value === c ? "var(--shell-900)" : "var(--paper-0)",
            color: value === c ? "#fff" : "var(--ink-600)",
          }}
        >
          {c}
        </button>
      ))}
    </div>
  );
}

function StatTile({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: string }) {
  return (
    <div className="rounded-xl px-4 py-3" style={{ border: "1px solid var(--paper-200)", background: "var(--paper-0)" }}>
      <div className="text-[22px] font-display font-semibold whitespace-nowrap" style={{ color: accent ?? "var(--ink-900)" }}>
        {value}
      </div>
      <div className="text-[11px]" style={{ color: "var(--ink-600)" }}>
        {label}
      </div>
      {sub && (
        <div className="text-[10.5px] mt-0.5" style={{ color: "var(--ink-400)" }}>
          {sub}
        </div>
      )}
    </div>
  );
}

function BarPanel({ title, slices, top = 5 }: { title: string; slices: ConcentrationSlice[]; top?: number }) {
  const shown = slices.slice(0, top);
  const maxPct = Math.max(...shown.map((s) => s.pct), 1);
  return (
    <div className="rounded-xl overflow-hidden" style={{ border: "1px solid var(--paper-200)", background: "var(--paper-0)" }}>
      <div className="px-4 py-3" style={{ borderBottom: "1px solid var(--paper-100)" }}>
        <span className="font-display font-semibold text-[13px]" style={{ color: "var(--ink-900)" }}>
          {title}
        </span>
      </div>
      <div className="p-3 flex flex-col gap-2">
        {shown.length === 0 && (
          <div className="text-[12px] text-center py-4" style={{ color: "var(--ink-400)" }}>
            No premium data yet.
          </div>
        )}
        {shown.map((s) => (
          <div key={s.label}>
            <div className="flex items-center justify-between text-[11.5px] mb-0.5 gap-2">
              <span className="truncate" style={{ color: "var(--ink-900)" }}>
                {s.label}
              </span>
              <span className="flex-shrink-0" style={{ color: "var(--ink-600)" }}>
                {s.pct.toFixed(0)}%
              </span>
            </div>
            <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--paper-100)" }}>
              <div
                className="h-full rounded-full"
                style={{ width: `${(s.pct / maxPct) * 100}%`, background: "var(--brass-500)" }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SplitBar({
  title,
  leftLabel,
  leftValue,
  leftPct,
  rightLabel,
  rightValue,
}: {
  title: string;
  leftLabel: string;
  leftValue: string;
  leftPct: number;
  rightLabel: string;
  rightValue: string;
}) {
  return (
    <div className="rounded-xl p-4" style={{ border: "1px solid var(--paper-200)", background: "var(--paper-0)" }}>
      <div className="font-display font-semibold text-[13px] mb-2" style={{ color: "var(--ink-900)" }}>
        {title}
      </div>
      <div className="h-2 rounded-full overflow-hidden flex mb-2" style={{ background: "var(--paper-100)" }}>
        <div style={{ width: `${leftPct}%`, background: "var(--line-motor)" }} />
      </div>
      <div className="flex items-center justify-between text-[11.5px] gap-2">
        <div className="truncate">
          <span style={{ color: "var(--line-motor)" }}>●</span> {leftLabel} — <span style={{ color: "var(--ink-900)" }}>{leftValue}</span>
        </div>
        <div className="flex-shrink-0" style={{ color: "var(--ink-600)" }}>
          {rightLabel} — {rightValue}
        </div>
      </div>
    </div>
  );
}

export function ExecutiveOverview() {
  const policies = useDb((s) => s.policies);
  const subPolicies = useDb((s) => s.subPolicies);
  const debitNotes = useDb((s) => s.debitNotes);
  const riskClasses = useDb((s) => s.riskClasses);
  const insurers = useDb((s) => s.insurers);
  const clients = useDb((s) => s.clients);
  const claims = useDb((s) => s.claims);
  const agents = useDb((s) => s.agents);
  const [currency, setCurrency] = useState<Currency>("KES");

  const metrics = useMemo(
    () =>
      computeExecutiveMetrics({
        policies,
        subPolicies,
        debitNotes,
        riskClasses,
        insurers,
        clients,
        claims,
        agents,
        today: todayISO(),
      }),
    [policies, subPolicies, debitNotes, riskClasses, insurers, clients, claims, agents]
  );

  const money = (n: number) => formatExecMoney(n, currency);

  return (
    <div className="mb-7">
      <div className="flex items-center justify-between mb-1">
        <h2 className="font-display font-semibold text-[16px]" style={{ color: "var(--ink-900)" }}>
          Executive Overview
        </h2>
        <div className="flex items-center gap-3">
          <span className="text-[11px]" style={{ color: "var(--ink-400)" }}>
            {metrics.activePolicyCount.toLocaleString()} active policies
          </span>
          <CurrencyToggle value={currency} onChange={setCurrency} />
        </div>
      </div>
      <p className="text-[12px] mb-3" style={{ color: "var(--ink-600)" }}>
        Book value, concentration risk, and claims experience across the whole portfolio.
      </p>

      <div className="grid grid-cols-4 gap-3 mb-3">
        <StatTile label="Gross Written Premium" value={money(metrics.gwp)} sub="Annualized, across active policies" />
        <StatTile
          label="Brokerage Commission Income"
          value={money(metrics.commissionIncome)}
          sub="Estimated, at contracted rates"
          accent="var(--success-600)"
        />
        <StatTile
          label="Loss Ratio"
          value={`${metrics.lossRatioPct.toFixed(1)}%`}
          sub={`${money(metrics.totalClaimed)} claimed vs. premium`}
          accent={metrics.lossRatioPct > 60 ? "var(--danger-600)" : "var(--ink-900)"}
        />
        <StatTile
          label="Renewal Pipeline (90 Days)"
          value={money(metrics.renewalPipeline.premium)}
          sub={`${metrics.renewalPipeline.count} policies to renew`}
          accent="var(--brass-600)"
        />
      </div>

      <div className="grid grid-cols-3 gap-3 mb-3">
        <BarPanel title="Business Line Diversification" slices={metrics.businessLineMix} />
        <BarPanel title="Insurer Concentration" slices={metrics.insurerConcentration} />
        <BarPanel title="Top Client Concentration" slices={metrics.clientConcentration} />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <SplitBar
          title="New Business vs. Existing Book"
          leftLabel="New (12 mo.)"
          leftValue={money(metrics.newBusiness.premium)}
          leftPct={metrics.gwp > 0 ? (metrics.newBusiness.premium / metrics.gwp) * 100 : 0}
          rightLabel="Existing"
          rightValue={money(metrics.existingBook.premium)}
        />
        <SplitBar
          title="Distribution Channel Mix"
          leftLabel="Direct"
          leftValue={`${metrics.channelMix.directPct.toFixed(0)}%`}
          leftPct={metrics.channelMix.directPct}
          rightLabel="Agency"
          rightValue={`${(100 - metrics.channelMix.directPct).toFixed(0)}%`}
        />
        <StatTile
          label="Open Claims Exposure"
          value={money(metrics.openClaimsExposure.value)}
          sub={`${metrics.openClaimsExposure.count} claims pending / under review`}
          accent="var(--danger-600)"
        />
      </div>
    </div>
  );
}
