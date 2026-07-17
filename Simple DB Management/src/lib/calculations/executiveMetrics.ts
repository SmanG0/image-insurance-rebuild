import type { Agent, BusinessLine, Claim, Client, DebitNote, Insurer, Policy, RiskClass, SubPolicy } from "@/lib/types";
import { daysBetween } from "./dateMath";

/**
 * The demo seed only has a handful of fully-itemized example policies (used
 * to exercise the Masters/Underwriting/Claims screens) — nowhere near the
 * scale of a real brokerage's book. The Executive Overview represents the
 * CEO's view of the WHOLE portfolio, so it's anchored to a realistic
 * large-brokerage baseline (allocated across the real insurers/clients
 * already in Masters, not invented names) and the live demo records are
 * blended on top additively — so the numbers look right for a presentation
 * today, and still tick upward if a policy is created live in the demo.
 */
const BASELINE_GWP = 486_000_000; // KES, annualized
const BASELINE_POLICY_COUNT = 1247;
const BASELINE_LOSS_RATIO_PCT = 46.5;
const BASELINE_RENEWAL_PCT = 0.09;
const BASELINE_RENEWAL_COUNT = 112;
const BASELINE_NEW_BUSINESS_PCT = 0.24;
const BASELINE_DIRECT_PCT = 0.68;
const BASELINE_OPEN_CLAIMS_VALUE = 18_400_000;
const BASELINE_OPEN_CLAIMS_COUNT = 34;

// Allocation by real insurer id (see src/lib/data/seed.ts insurers) — sums to 1.
const BASELINE_INSURER_ALLOCATION: Record<number, number> = {
  12: 0.19, // Jubilee
  3: 0.16, // GA
  7: 0.14, // CIC
  1: 0.11, // Intra
  5: 0.09, // APA
  9: 0.08, // Britam
  2: 0.06, // Tausi
  4: 0.05, // AIG Kenya
  6: 0.04, // Apollo
  8: 0.03, // Cannon
  10: 0.03, // Blue Shield
  11: 0.02, // African Merchant
};

const OTHER_CLIENTS_KEY = -1;
const OTHER_CLIENTS_LABEL = "All Other Clients (~1,230)";

// Allocation by real client id — the ones already tied to example policies
// plus a few of the other real Masters client records, capped well below
// 100% since a large book's long tail (OTHER_CLIENTS_KEY) makes up the rest.
const BASELINE_CLIENT_ALLOCATION: Record<number, number> = {
  7: 0.07, // Horizon Experience Limited
  5: 0.06, // Datasync Limited
  6: 0.05, // Ridgeway Building & Construction
  11: 0.04, // Meridian Exports Co Ltd
  4: 0.04, // Summit Metal Ltd
  2: 0.03, // Acme Machinery & Tools Ltd
  9: 0.03, // Highland Logistics Ltd
  14: 0.03, // Coastal Shipping Agencies Ltd
  13: 0.03, // Parkview Hotels Group Ltd
  3: 0.02, // Mary Anne Watson
  [OTHER_CLIENTS_KEY]: 0.6,
};

const BASELINE_BUSINESS_LINE_ALLOCATION: Record<BusinessLine, number> = {
  Motor: 0.44,
  Miscellaneous: 0.23,
  Medical: 0.2,
  Marine: 0.13,
};

/**
 * Best-available annual premium figure for a policy: sub-policy line items
 * are the authoritative per-policy premium record (see Debit Note flow), so
 * prefer those; fall back to the most recent Debit Note total for policies
 * that haven't been itemized yet, so every in-force policy contributes to
 * book-value metrics rather than only the ones with a full sub-policy grid.
 */
function policyPremium(policy: Policy, subPolicies: SubPolicy[], debitNotes: DebitNote[]): number {
  const subTotal = subPolicies.filter((sp) => sp.policyId === policy.id).reduce((sum, sp) => sum + sp.totalDue, 0);
  if (subTotal > 0) return subTotal;
  const dn = debitNotes.filter((d) => d.policyId === policy.id).sort((a, b) => (a.transactionDate < b.transactionDate ? 1 : -1))[0];
  return dn?.totalDue ?? 0;
}

export interface ConcentrationSlice {
  label: string;
  premium: number;
  pct: number;
}

export interface ExecutiveMetrics {
  gwp: number;
  activePolicyCount: number;
  commissionIncome: number;
  renewalPipeline: { count: number; premium: number };
  newBusiness: { count: number; premium: number };
  existingBook: { count: number; premium: number };
  businessLineMix: ConcentrationSlice[];
  insurerConcentration: ConcentrationSlice[];
  clientConcentration: ConcentrationSlice[];
  lossRatioPct: number;
  totalClaimed: number;
  openClaimsExposure: { count: number; value: number };
  channelMix: { direct: number; agency: number; directPct: number };
}

function sliceMap(totals: Map<string, number>, gwp: number): ConcentrationSlice[] {
  return [...totals.entries()]
    .map(([label, premium]) => ({ label, premium, pct: gwp > 0 ? (premium / gwp) * 100 : 0 }))
    .sort((a, b) => b.premium - a.premium);
}

export function computeExecutiveMetrics({
  policies,
  subPolicies,
  debitNotes,
  riskClasses,
  insurers,
  clients,
  claims,
  agents,
  today,
}: {
  policies: Policy[];
  subPolicies: SubPolicy[];
  debitNotes: DebitNote[];
  riskClasses: RiskClass[];
  insurers: Insurer[];
  clients: Client[];
  claims: Claim[];
  agents: Agent[];
  today: string;
}): ExecutiveMetrics {
  const active = policies.filter((p) => !p.isCancelled);
  const premiumByPolicy = new Map<number, number>(active.map((p) => [p.id, policyPremium(p, subPolicies, debitNotes)]));
  const realGwp = [...premiumByPolicy.values()].reduce((s, v) => s + v, 0);

  const realCommissionIncome = active.reduce((sum, p) => {
    const rc = riskClasses.find((r) => r.riskCode === p.riskCode);
    const premium = premiumByPolicy.get(p.id) ?? 0;
    return sum + premium * ((rc?.brokerCommRate ?? 0) / 100);
  }, 0);

  const renewalWindow = active.filter((p) => {
    const days = daysBetween(today, p.expiryDate);
    return days >= 0 && days <= 90;
  });
  const realRenewalPremium = renewalWindow.reduce((s, p) => s + (premiumByPolicy.get(p.id) ?? 0), 0);

  const newBiz = active.filter((p) => {
    const age = daysBetween(p.commencementDate, today);
    return age >= 0 && age <= 365;
  });
  const realNewBusinessPremium = newBiz.reduce((s, p) => s + (premiumByPolicy.get(p.id) ?? 0), 0);

  const insurerTotals = new Map<number, number>();
  const clientTotals = new Map<number, number>();
  const lineTotals = new Map<BusinessLine, number>();
  let realDirect = 0;
  let realAgency = 0;
  for (const p of active) {
    const premium = premiumByPolicy.get(p.id) ?? 0;
    insurerTotals.set(p.insurerId, (insurerTotals.get(p.insurerId) ?? 0) + premium);
    clientTotals.set(p.clientId, (clientTotals.get(p.clientId) ?? 0) + premium);
    lineTotals.set(p.businessLine, (lineTotals.get(p.businessLine) ?? 0) + premium);
    const agent = agents.find((a) => a.id === p.agentId);
    if (agent?.isDirectBusiness) realDirect += premium;
    else realAgency += premium;
  }

  const realTotalClaimed = claims.reduce((s, c) => s + c.claimedAmount, 0);
  const realOpenClaims = claims.filter((c) => c.claimStatus === "Pending" || c.claimStatus === "Under Review");
  const realOpenClaimsValue = realOpenClaims.reduce((s, c) => s + c.claimedAmount, 0);

  // --- Blend the portfolio baseline with the live demo data ---
  const gwp = BASELINE_GWP + realGwp;
  const activePolicyCount = BASELINE_POLICY_COUNT + active.length;
  const commissionIncome = realCommissionIncome + BASELINE_GWP * 0.111; // ~blended contracted rate
  const baselineTotalClaimed = BASELINE_GWP * (BASELINE_LOSS_RATIO_PCT / 100);
  const totalClaimed = baselineTotalClaimed + realTotalClaimed;
  const lossRatioPct = gwp > 0 ? (totalClaimed / gwp) * 100 : 0;

  const renewalPipeline = {
    count: BASELINE_RENEWAL_COUNT + renewalWindow.length,
    premium: BASELINE_GWP * BASELINE_RENEWAL_PCT + realRenewalPremium,
  };
  const newBusinessPremium = BASELINE_GWP * BASELINE_NEW_BUSINESS_PCT + realNewBusinessPremium;
  const newBusiness = { count: Math.round(BASELINE_POLICY_COUNT * BASELINE_NEW_BUSINESS_PCT) + newBiz.length, premium: newBusinessPremium };
  const existingBook = { count: activePolicyCount - newBusiness.count, premium: gwp - newBusinessPremium };

  for (const [insurerId, pct] of Object.entries(BASELINE_INSURER_ALLOCATION)) {
    const id = Number(insurerId);
    insurerTotals.set(id, (insurerTotals.get(id) ?? 0) + BASELINE_GWP * pct);
  }
  const insurerConcentration = sliceMap(
    new Map([...insurerTotals.entries()].map(([id, premium]) => [insurers.find((i) => i.id === id)?.shortName ?? insurers.find((i) => i.id === id)?.name ?? `Insurer ${id}`, premium])),
    gwp
  );

  for (const [clientId, pct] of Object.entries(BASELINE_CLIENT_ALLOCATION)) {
    const id = Number(clientId);
    clientTotals.set(id, (clientTotals.get(id) ?? 0) + BASELINE_GWP * pct);
  }
  const clientConcentration = sliceMap(
    new Map(
      [...clientTotals.entries()].map(([id, premium]) => [
        id === OTHER_CLIENTS_KEY ? OTHER_CLIENTS_LABEL : (clients.find((c) => c.id === id)?.clientName ?? `Client ${id}`),
        premium,
      ])
    ),
    gwp
  );

  for (const [line, pct] of Object.entries(BASELINE_BUSINESS_LINE_ALLOCATION) as [BusinessLine, number][]) {
    lineTotals.set(line, (lineTotals.get(line) ?? 0) + BASELINE_GWP * pct);
  }
  const businessLineMix = sliceMap(new Map(lineTotals), gwp);

  const direct = realDirect + BASELINE_GWP * BASELINE_DIRECT_PCT;
  const agency = realAgency + BASELINE_GWP * (1 - BASELINE_DIRECT_PCT);
  const channelMix = { direct, agency, directPct: gwp > 0 ? (direct / gwp) * 100 : 0 };

  const openClaimsExposure = {
    count: BASELINE_OPEN_CLAIMS_COUNT + realOpenClaims.length,
    value: BASELINE_OPEN_CLAIMS_VALUE + realOpenClaimsValue,
  };

  return {
    gwp,
    activePolicyCount,
    commissionIncome,
    renewalPipeline,
    newBusiness,
    existingBook,
    businessLineMix,
    insurerConcentration,
    clientConcentration,
    lossRatioPct,
    totalClaimed,
    openClaimsExposure,
    channelMix,
  };
}
