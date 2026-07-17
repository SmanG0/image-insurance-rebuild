import type { DebitNote, Journal, JournalLine, LedgerAccount, Policy, PolicyTransaction } from "@/lib/types";

/**
 * Double-entry posting for a premium transaction (v2 §10).
 *
 * A broker's premium posting, in plain terms:
 *   - The CLIENT owes the gross premium          → debit the client (debtor)
 *   - The INSURER is owed premium net of our commission → credit the insurer (creditor)
 *   - WE earn brokerage                          → credit commission income
 *   - Statutory levies (PCF, Training Levy, Stamp Duty) are collected on behalf
 *     of the regulator                            → credit the statutory control account
 *
 * The sum of debits equals the sum of credits, always.
 */

export interface PostingContext {
  clientLedgerId: number;
  insurerLedgerId: number;
  commissionIncomeLedgerId: number;
  statutoryLedgerId: number;
}

// Well-known ledger-group names used to resolve control accounts from the chart.
export const LEDGER_GROUPS = {
  debtors: "Sundry Debtors",
  creditors: "Sundry Creditors",
  income: "Income",
  statutory: "Statutory",
  bank: "Bank",
} as const;

export function resolvePostingContext(
  txn: PolicyTransaction,
  policy: Policy,
  ledgerAccounts: LedgerAccount[]
): PostingContext | null {
  const clientLedger = ledgerAccounts.find((l) => l.partyKind === "client" && l.partyId === policy.clientId);
  const insurerLedger = ledgerAccounts.find((l) => l.partyKind === "insurer" && l.partyId === policy.insurerId);
  const commissionIncome = ledgerAccounts.find((l) => l.ledgerGroup === LEDGER_GROUPS.income);
  const statutory = ledgerAccounts.find((l) => l.ledgerGroup === LEDGER_GROUPS.statutory);
  if (!clientLedger || !insurerLedger || !commissionIncome || !statutory) return null;
  return {
    clientLedgerId: clientLedger.id,
    insurerLedgerId: insurerLedger.id,
    commissionIncomeLedgerId: commissionIncome.id,
    statutoryLedgerId: statutory.id,
  };
}

export function buildPostingLines(
  txn: PolicyTransaction,
  ctx: PostingContext,
  debitNote?: DebitNote
): JournalLine[] {
  const gross = txn.grossPremium;
  const commission = txn.brokerCommAmt;
  const levies = debitNote
    ? debitNote.trainingLevyAmt + debitNote.pcfAmt + debitNote.stampDuty
    : 0;
  const totalDebtor = gross + levies; // what the client owes
  const insurerCredit = gross - commission; // what we owe the insurer

  const lines: JournalLine[] = [
    { ledgerAccountId: ctx.clientLedgerId, side: "debit", amount: round2(totalDebtor) },
    { ledgerAccountId: ctx.insurerLedgerId, side: "credit", amount: round2(insurerCredit) },
    { ledgerAccountId: ctx.commissionIncomeLedgerId, side: "credit", amount: round2(commission) },
  ];
  if (levies > 0) {
    lines.push({ ledgerAccountId: ctx.statutoryLedgerId, side: "credit", amount: round2(levies) });
  }
  return lines;
}

export function postPolicyTransaction(
  txn: PolicyTransaction,
  policy: Policy,
  ledgerAccounts: LedgerAccount[],
  nextJournalNo: string,
  debitNote?: DebitNote
): Journal | null {
  const ctx = resolvePostingContext(txn, policy, ledgerAccounts);
  if (!ctx) return null;
  const lines = buildPostingLines(txn, ctx, debitNote);
  return {
    id: 0, // assigned by the store
    journalNo: nextJournalNo,
    journalDate: txn.transactionDate,
    narration: `Premium ${txn.txnType} — ${policy.policyNo}`,
    policyTransactionId: txn.id,
    lines,
  };
}

export function journalIsBalanced(journal: Journal): boolean {
  const debit = sum(journal.lines.filter((l) => l.side === "debit").map((l) => l.amount));
  const credit = sum(journal.lines.filter((l) => l.side === "credit").map((l) => l.amount));
  return Math.abs(debit - credit) < 0.01;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
function sum(ns: number[]): number {
  return ns.reduce((a, b) => a + b, 0);
}
