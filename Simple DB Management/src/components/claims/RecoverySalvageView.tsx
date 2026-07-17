"use client";

import { useDb } from "@/lib/store/useDb";
import { GroupBox, formatMoney } from "@/components/controls/Retro";
import { formatDisplayDate } from "@/lib/calculations/dateMath";

/** Third-party recovery + salvage/valuation, both attached to claims.
 * v2: third_party_recoveries + salvage_valuations. */
export function RecoverySalvageView() {
  const claims = useDb((s) => s.claims);
  const recoveries = useDb((s) => s.thirdPartyRecoveries);
  const salvages = useDb((s) => s.salvageValuations);

  const claimNo = (id: number) => claims.find((c) => c.id === id)?.brokerClaimNo ?? `Claim ${id}`;

  return (
    <div className="flex flex-col h-full overflow-auto p-3 gap-3">
      <GroupBox legend="Third-Party Recovery">
        <table className="retro-grid">
          <thead>
            <tr>
              <th style={{ width: 150 }}>Claim No</th>
              <th>Third Party</th>
              <th style={{ width: 120, textAlign: "right" }}>Claimed</th>
              <th style={{ width: 120, textAlign: "right" }}>Recovered</th>
              <th style={{ width: 110 }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {recoveries.map((r) => (
              <tr key={r.id}>
                <td className="font-mono">{claimNo(r.claimId)}</td>
                <td>{r.thirdParty}</td>
                <td style={{ textAlign: "right" }} className="font-mono">
                  {formatMoney(r.amountClaimed)}
                </td>
                <td style={{ textAlign: "right" }} className="font-mono">
                  {formatMoney(r.amountRecovered)}
                </td>
                <td>
                  <span
                    className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
                    style={{ background: r.status === "Recovered" ? "#1f7a3f" : r.status === "Written Off" ? "#6b7280" : "#b9791f", color: "#fff" }}
                  >
                    {r.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </GroupBox>

      <GroupBox legend="Salvage / Valuation (Bidders)">
        {salvages.map((s) => (
          <div key={s.id} className="mb-3">
            <div className="text-[12.5px] font-semibold mb-1">
              {claimNo(s.claimId)} — {s.itemDescription}
            </div>
            <div className="text-[11px] mb-1" style={{ color: "var(--ink-600)" }}>
              Valuation requested {formatDisplayDate(s.requestDate)}
              {s.winningBidder && (
                <>
                  {" · Awarded to "}
                  <strong>{s.winningBidder}</strong> at {formatMoney(s.winningBid ?? 0)} KES
                </>
              )}
            </div>
            <table className="retro-grid">
              <thead>
                <tr>
                  <th>Bidder</th>
                  <th style={{ width: 140, textAlign: "right" }}>Bid (KES)</th>
                  <th style={{ width: 90 }}>Result</th>
                </tr>
              </thead>
              <tbody>
                {[...s.bidders]
                  .sort((a, b) => b.bid - a.bid)
                  .map((b, i) => {
                    const isWinner = b.bidder === s.winningBidder;
                    return (
                      <tr key={i} style={{ background: isWinner ? "rgba(31,122,63,0.08)" : undefined }}>
                        <td>{b.bidder}</td>
                        <td style={{ textAlign: "right" }} className="font-mono">
                          {formatMoney(b.bid)}
                        </td>
                        <td>{isWinner ? "★ Awarded" : ""}</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        ))}
      </GroupBox>
    </div>
  );
}
