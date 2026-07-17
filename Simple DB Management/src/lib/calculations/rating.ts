import type { DebitNotePremiumLine, PremiumScheduleCharge, TransactionType } from "@/lib/types";
import { daysBetween, prorataFraction } from "./dateMath";

export const TRAINING_LEVY_RATE = 0.2; // % — statutory constant, system-wide
export const PCF_RATE = 0.25; // % — Policyholders Compensation Fund
export const STAMP_DUTY_FLAT = 40; // KSHS — statutory flat fee per debit note

export interface RatingInput {
  sumInsured: number;
  riskCode: number;
  schedule: PremiumScheduleCharge[];
  businessType: TransactionType;
  commencementDate: string;
  expiryDate: string;
  transactionDate: string;
  calcProrata: boolean;
  brokerCommRate: number;
  agentCommRate: number;
}

export interface RatingResult {
  premiumLines: DebitNotePremiumLine[];
  grossPremium: number;
  trainingLevyAmt: number;
  pcfAmt: number;
  stampDuty: number;
  brokerCommAmt: number;
  agentCommAmt: number;
  totalDue: number;
  days: number;
  prorataFraction: number;
}

/**
 * Mirrors the Debit Note screen behavior: rate the sum insured against the
 * risk class's premium schedule, apply the prorate fraction for short-period
 * transactions (Addendum/Refund/mid-term New), then layer statutory
 * levies + commission on top of the gross premium.
 */
export function rateDebitNote(input: RatingInput): RatingResult {
  const {
    sumInsured,
    riskCode,
    schedule,
    commencementDate,
    expiryDate,
    transactionDate,
    calcProrata,
    brokerCommRate,
    agentCommRate,
  } = input;

  const days = daysBetween(commencementDate, expiryDate) || 365;
  const fraction =
    calcProrata && input.businessType !== "Renewal" && input.businessType !== "New"
      ? prorataFraction(commencementDate, expiryDate, transactionDate, expiryDate)
      : 1;

  const charges = schedule
    .filter((c) => c.riskCode === riskCode)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const premiumLines: DebitNotePremiumLine[] = charges.map((charge) => {
    let premium: number;
    if (charge.minimumPremium && charge.ratePct === 0) {
      premium = charge.minimumPremium;
    } else {
      premium = sumInsured * (charge.ratePct / 100);
    }
    if (charge.isProrate) premium *= fraction;
    return {
      chargeType: charge.chargeType,
      ratePct: charge.ratePct,
      sumInsured,
      premium: Math.round(premium * 100) / 100,
      comment: charge.ratePct < 0 ? "Optional" : "Fixed",
    };
  });

  const grossPremium = Math.round(premiumLines.reduce((sum, l) => sum + l.premium, 0) * 100) / 100;
  const trainingLevyAmt = Math.round(grossPremium * (TRAINING_LEVY_RATE / 100) * 100) / 100;
  const pcfAmt = Math.round(grossPremium * (PCF_RATE / 100) * 100) / 100;
  const stampDuty = STAMP_DUTY_FLAT;
  const brokerCommAmt = Math.round(grossPremium * (brokerCommRate / 100) * 100) / 100;
  const agentCommAmt = Math.round(grossPremium * (agentCommRate / 100) * 100) / 100;
  const totalDue = Math.round((grossPremium + trainingLevyAmt + pcfAmt + stampDuty) * 100) / 100;

  return {
    premiumLines,
    grossPremium,
    trainingLevyAmt,
    pcfAmt,
    stampDuty,
    brokerCommAmt,
    agentCommAmt,
    totalDue,
    days,
    prorataFraction: fraction,
  };
}
