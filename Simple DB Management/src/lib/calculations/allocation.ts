import type { PolicyTransaction, Receipt, StatementLine } from "@/lib/types";

/**
 * Statement matching (v2 reconciliation). Pairs each unmatched statement line
 * against a candidate receipt (bank side) or policy transaction (insurer side)
 * by nearest amount within a small tolerance. Returns a suggested receipt/txn id
 * per line, or null if nothing plausible.
 */

const TOLERANCE = 1.0; // KES

export function suggestBankMatch(line: StatementLine, receipts: Receipt[]): number | null {
  const candidate = receipts
    .filter((r) => Math.abs(r.amount - line.amount) <= TOLERANCE)
    .sort((a, b) => Math.abs(a.amount - line.amount) - Math.abs(b.amount - line.amount))[0];
  return candidate?.id ?? null;
}

export function suggestInsurerMatch(line: StatementLine, txns: PolicyTransaction[]): number | null {
  // Insurer statements list what we owe them: gross premium net of our commission.
  const candidate = txns
    .map((t) => ({ id: t.id, net: t.grossPremium - t.brokerCommAmt }))
    .filter((c) => Math.abs(c.net - line.amount) <= TOLERANCE)
    .sort((a, b) => Math.abs(a.net - line.amount) - Math.abs(b.net - line.amount))[0];
  return candidate?.id ?? null;
}
