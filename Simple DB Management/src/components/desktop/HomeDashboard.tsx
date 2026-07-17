"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useDb } from "@/lib/store/useDb";
import { daysBetween, formatDisplayDate, todayISO } from "@/lib/calculations/dateMath";
import { LineTag, formatMoney } from "@/components/controls/Retro";
import type { BusinessLine } from "@/lib/types";
import { ExecutiveOverview } from "./ExecutiveOverview";

function Card({
  title,
  count,
  accent,
  onClick,
  children,
}: {
  title: string;
  count: number;
  accent: string;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col rounded-xl overflow-hidden" style={{ border: "1px solid var(--paper-200)", background: "var(--paper-0)" }}>
      <div
        className="flex items-center justify-between px-4 py-3 cursor-pointer"
        style={{ borderBottom: "1px solid var(--paper-100)" }}
        onClick={onClick}
      >
        <span className="font-display font-semibold text-[13px]" style={{ color: "var(--ink-900)" }}>
          {title}
        </span>
        <span
          className="text-[12px] font-semibold rounded-full px-2 py-0.5"
          style={{ background: accent, color: "#fff", minWidth: 22, textAlign: "center" }}
        >
          {count}
        </span>
      </div>
      <div className="flex-1 overflow-auto" style={{ maxHeight: 220 }}>
        {children}
      </div>
    </div>
  );
}

function Row({ left, right, sub, danger }: { left: string; right?: string; sub?: string; danger?: boolean }) {
  return (
    <div className="px-4 py-2 flex items-center justify-between gap-3" style={{ borderBottom: "1px solid var(--paper-100)" }}>
      <div className="min-w-0">
        <div className="text-[12.5px] truncate" style={{ color: "var(--ink-900)" }}>
          {left}
        </div>
        {sub && (
          <div className="text-[11px] truncate" style={{ color: "var(--ink-400)" }}>
            {sub}
          </div>
        )}
      </div>
      {right && (
        <div className="text-[11px] font-semibold flex-shrink-0" style={{ color: danger ? "var(--danger-600)" : "var(--ink-600)" }}>
          {right}
        </div>
      )}
    </div>
  );
}

function EmptyRow({ text }: { text: string }) {
  return (
    <div className="px-4 py-6 text-center text-[12px]" style={{ color: "var(--ink-400)" }}>
      {text}
    </div>
  );
}

export function HomeDashboard() {
  const router = useRouter();
  const policies = useDb((s) => s.policies);
  const clients = useDb((s) => s.clients);
  const insurers = useDb((s) => s.insurers);
  const claims = useDb((s) => s.claims);
  const documents = useDb((s) => s.documents);
  const claimDocumentChecks = useDb((s) => s.claimDocumentChecks);

  const today = todayISO();

  const expiringPolicies = useMemo(() => {
    return policies
      .filter((p) => !p.isCancelled)
      .map((p) => ({ p, days: daysBetween(today, p.expiryDate) }))
      .filter((x) => x.days >= 0 && x.days <= 30)
      .sort((a, b) => a.days - b.days);
  }, [policies, today]);

  const openClaims = useMemo(() => {
    return claims
      .filter((c) => c.claimStatus === "Pending" || c.claimStatus === "Under Review")
      .sort((a, b) => (a.transactionDate < b.transactionDate ? -1 : 1));
  }, [claims]);

  const missingDocClaims = useMemo(() => {
    const byClaimMissing = new Map<number, number>();
    for (const chk of claimDocumentChecks) {
      if (!chk.isReceived) byClaimMissing.set(chk.claimId, (byClaimMissing.get(chk.claimId) ?? 0) + 1);
    }
    return claims
      .filter((c) => byClaimMissing.has(c.id) && c.claimStatus !== "Settled" && c.claimStatus !== "Repudiated")
      .map((c) => ({ c, missing: byClaimMissing.get(c.id) ?? 0 }))
      .sort((a, b) => b.missing - a.missing);
  }, [claims, claimDocumentChecks]);

  const recentlySettled = useMemo(() => {
    return claims
      .filter((c) => c.claimStatus === "Settled")
      .sort((a, b) => (a.transactionDate < b.transactionDate ? 1 : -1))
      .slice(0, 5);
  }, [claims]);

  const clientName = (id: number) => clients.find((c) => c.id === id)?.clientName ?? "Unknown";
  const insurerName = (id: number) => insurers.find((i) => i.id === id)?.shortName ?? "—";
  const docName = (id: number) => documents.find((d) => d.id === id)?.name ?? "Document";

  const totalActivePolicies = policies.filter((p) => !p.isCancelled).length;
  const totalOpenClaims = openClaims.length;

  return (
    <div className="h-full overflow-auto">
      <div className="max-w-6xl mx-auto p-6">
        <ExecutiveOverview />

        <div className="flex items-baseline justify-between mb-1">
          <h1 className="font-display font-semibold text-[19px]" style={{ color: "var(--ink-900)" }}>
            Today&apos;s Briefing
          </h1>
          <span className="text-[12px]" style={{ color: "var(--ink-400)" }}>
            {formatDisplayDate(today)}
          </span>
        </div>
        <p className="text-[12.5px] mb-5" style={{ color: "var(--ink-600)" }}>
          Snapshot for underwriting and claims — refreshes automatically as records change.
        </p>

        <div className="grid grid-cols-4 gap-3 mb-5">
          {[
            { label: "Active Policies", value: totalActivePolicies },
            { label: "Expiring ≤ 30 Days", value: expiringPolicies.length },
            { label: "Open Claims", value: totalOpenClaims },
            { label: "Awaiting Documents", value: missingDocClaims.length },
          ].map((s) => (
            <div key={s.label} className="rounded-xl px-4 py-3" style={{ border: "1px solid var(--paper-200)", background: "var(--paper-50)" }}>
              <div className="text-[20px] font-display font-semibold" style={{ color: "var(--ink-900)" }}>
                {s.value}
              </div>
              <div className="text-[11px]" style={{ color: "var(--ink-600)" }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Card
            title="Renewals Due (Next 30 Days)"
            count={expiringPolicies.length}
            accent="var(--brass-500)"
            onClick={() => router.push("/underwriting")}
          >
            {expiringPolicies.length === 0 && <EmptyRow text="No policies expiring in the next 30 days." />}
            {expiringPolicies.slice(0, 8).map(({ p, days }) => (
              <Row
                key={p.id}
                left={`${clientName(p.clientId)} — ${p.fileRefNo}`}
                sub={`${insurerName(p.insurerId)} · expires ${formatDisplayDate(p.expiryDate)}`}
                right={days === 0 ? "Today" : `${days}d`}
                danger={days <= 7}
              />
            ))}
          </Card>

          <Card
            title="Open Claims"
            count={openClaims.length}
            accent="var(--line-motor)"
            onClick={() => router.push("/claims")}
          >
            {openClaims.length === 0 && <EmptyRow text="No pending or under-review claims." />}
            {openClaims.slice(0, 8).map((c) => (
              <Row
                key={c.id}
                left={`${clientName(c.clientId)} — ${c.brokerClaimNo}`}
                sub={`${c.businessLine} · ${insurerName(c.insurerId)}`}
                right={c.claimStatus}
                danger={c.claimStatus === "Pending"}
              />
            ))}
          </Card>

          <Card
            title="Claims Awaiting Documents"
            count={missingDocClaims.length}
            accent="var(--danger-600)"
            onClick={() => router.push("/claims")}
          >
            {missingDocClaims.length === 0 && <EmptyRow text="No outstanding document requests." />}
            {missingDocClaims.slice(0, 8).map(({ c, missing }) => {
              const missingNames = claimDocumentChecks
                .filter((chk) => chk.claimId === c.id && !chk.isReceived)
                .map((chk) => docName(chk.documentId))
                .join(", ");
              return (
                <Row
                  key={c.id}
                  left={`${clientName(c.clientId)} — ${c.brokerClaimNo}`}
                  sub={missingNames}
                  right={`${missing} missing`}
                  danger
                />
              );
            })}
          </Card>

          <Card
            title="Recently Settled"
            count={recentlySettled.length}
            accent="var(--success-600)"
            onClick={() => router.push("/claims")}
          >
            {recentlySettled.length === 0 && <EmptyRow text="No settled claims on file yet." />}
            {recentlySettled.map((c) => (
              <Row
                key={c.id}
                left={`${clientName(c.clientId)} — ${c.brokerClaimNo}`}
                sub={`${insurerName(c.insurerId)} · ${formatDisplayDate(c.transactionDate)}`}
                right={c.settledAmount ? `KSHS ${formatMoney(c.settledAmount)}` : undefined}
              />
            ))}
          </Card>
        </div>

        <div className="flex items-center gap-2 mt-5 text-[11px]" style={{ color: "var(--ink-400)" }}>
          <LineTag line={"Motor" as BusinessLine} />
          <LineTag line={"Marine" as BusinessLine} />
          <LineTag line={"Medical" as BusinessLine} />
          <LineTag line={"Miscellaneous" as BusinessLine} />
          <span className="ml-1">Business lines tracked across policies and claims.</span>
        </div>
      </div>
    </div>
  );
}
