"use client";

import { useDb } from "@/lib/store/useDb";
import type { PolicyTransaction } from "@/lib/types";
import { RetroButton } from "@/components/controls/Retro";
import { addYears, formatDisplayDate, todayISO } from "@/lib/calculations/dateMath";

const STATUS_STYLE: Record<PolicyTransaction["lifecycleStatus"], { bg: string; fg: string }> = {
  active: { bg: "#1f7a3f", fg: "#fff" },
  draft: { bg: "#b9791f", fg: "#fff" },
  superseded: { bg: "#6b7280", fg: "#fff" },
  cancelled: { bg: "#9ca3af", fg: "#fff" },
};

function StatusBadge({ status }: { status: PolicyTransaction["lifecycleStatus"] }) {
  const s = STATUS_STYLE[status];
  return (
    <span className="inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide" style={{ background: s.bg, color: s.fg }}>
      {status}
    </span>
  );
}

/**
 * Renewals — demonstrates the versioned Policy-Transaction lifecycle. A renewal
 * is created as a DRAFT transaction (without touching the live/active one), then
 * committed: the draft becomes active and the prior term is superseded. This
 * replaces the legacy *_renewal shadow-table approach.
 */
export function RenewalsWorkbench() {
  const policies = useDb((s) => s.policies);
  const txns = useDb((s) => s.policyTransactions);
  const clients = useDb((s) => s.clients);
  const addPolicyTransaction = useDb((s) => s.addPolicyTransaction);
  const updatePolicyTransaction = useDb((s) => s.updatePolicyTransaction);
  const supersedePolicyTransaction = useDb((s) => s.supersedePolicyTransaction);

  function activeFor(policyId: number) {
    return txns.find((t) => t.policyId === policyId && t.lifecycleStatus === "active");
  }
  function draftFor(policyId: number) {
    return txns.find((t) => t.policyId === policyId && t.lifecycleStatus === "draft");
  }

  function startRenewal(policyId: number) {
    const active = activeFor(policyId);
    if (!active) return;
    const commencement = active.expiryDate;
    addPolicyTransaction({
      policyId,
      txnType: "Renewal",
      lifecycleStatus: "draft",
      transactionDate: todayISO(),
      commencementDate: commencement,
      expiryDate: addYears(commencement, 1),
      currency: active.currency,
      exchangeRate: active.exchangeRate,
      grossPremium: active.grossPremium,
      brokerCommAmt: active.brokerCommAmt,
      agentCommAmt: active.agentCommAmt,
      netPayable: active.netPayable,
      passedToAccounting: false,
    });
  }
  function commitRenewal(draft: PolicyTransaction) {
    const active = activeFor(draft.policyId);
    if (active) supersedePolicyTransaction(active.id, draft.id);
    updatePolicyTransaction({ ...draft, lifecycleStatus: "active" });
  }
  function discardRenewal(draft: PolicyTransaction) {
    updatePolicyTransaction({ ...draft, lifecycleStatus: "cancelled" });
  }

  return (
    <div className="p-3 overflow-auto h-full text-[13px]">
      <div className="mb-2 text-[13px] font-semibold" style={{ color: "var(--ink-800)" }}>
        Renewals — Policy Transaction Lifecycle
      </div>
      <div className="mb-3 text-[11.5px]" style={{ color: "var(--ink-600)" }}>
        Start a renewal to create a <strong>draft</strong> transaction; the live policy is untouched until you <strong>commit</strong>. On commit the prior term is <strong>superseded</strong>.
      </div>
      <table className="w-full border-collapse text-[12px]">
        <thead>
          <tr style={{ background: "var(--paper-50)", borderBottom: "1px solid var(--paper-200)" }}>
            <th className="text-left px-2 py-1.5">Policy No</th>
            <th className="text-left px-2 py-1.5">Insured</th>
            <th className="text-left px-2 py-1.5">Current term (active)</th>
            <th className="text-left px-2 py-1.5">Renewal</th>
            <th className="text-left px-2 py-1.5">History</th>
          </tr>
        </thead>
        <tbody>
          {policies.map((p) => {
            const active = activeFor(p.id);
            const draft = draftFor(p.id);
            const insured = clients.find((c) => c.id === p.clientId)?.clientName ?? p.insuredName;
            const history = txns
              .filter((t) => t.policyId === p.id)
              .sort((a, b) => a.transactionDate.localeCompare(b.transactionDate));
            return (
              <tr key={p.id} style={{ borderBottom: "1px solid var(--paper-200)" }}>
                <td className="px-2 py-1.5 font-mono">{p.policyNo}</td>
                <td className="px-2 py-1.5">{insured}</td>
                <td className="px-2 py-1.5">
                  {active ? (
                    <span>
                      {formatDisplayDate(active.commencementDate)} → {formatDisplayDate(active.expiryDate)}
                    </span>
                  ) : (
                    <span style={{ color: "var(--ink-400)" }}>—</span>
                  )}
                </td>
                <td className="px-2 py-1.5">
                  {draft ? (
                    <div className="flex items-center gap-1.5">
                      <StatusBadge status="draft" />
                      <span className="text-[11px]" style={{ color: "var(--ink-600)" }}>
                        {formatDisplayDate(draft.commencementDate)} → {formatDisplayDate(draft.expiryDate)}
                      </span>
                      <RetroButton onClick={() => commitRenewal(draft)}>Commit</RetroButton>
                      <RetroButton onClick={() => discardRenewal(draft)}>Discard</RetroButton>
                    </div>
                  ) : active ? (
                    <RetroButton onClick={() => startRenewal(p.id)}>Start Renewal</RetroButton>
                  ) : (
                    <span style={{ color: "var(--ink-400)" }}>—</span>
                  )}
                </td>
                <td className="px-2 py-1.5">
                  <div className="flex flex-wrap gap-1">
                    {history.map((t) => (
                      <span key={t.id} title={`${t.txnType} · ${formatDisplayDate(t.transactionDate)}`}>
                        <StatusBadge status={t.lifecycleStatus} />
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
