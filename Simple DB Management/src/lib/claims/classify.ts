import type { Claim, Policy, RiskClass } from "@/lib/types";

export type ClaimType = "Motor" | "Marine" | "Miscellaneous" | "WIBA" | "Medical";

/**
 * Marine and WIBA claims/policies are stored with businessLine "Miscellaneous"
 * (there's no dedicated BusinessLine value for them) — only the risk class's
 * shortName actually distinguishes them. Anything that needs to classify a
 * claim or policy by claim type (registration eligibility, search filters)
 * must use this same risk-class-based heuristic rather than the raw
 * businessLine column, or Marine/WIBA records will never match.
 */
export function classifyRiskClass(rc: Pick<RiskClass, "shortName">): ClaimType | null {
  if (rc.shortName.startsWith("MAR")) return "Marine";
  if (rc.shortName === "WIBA") return "WIBA";
  return null;
}

export function eligiblePolicies(policies: Policy[], riskClasses: RiskClass[], claimType: ClaimType): Policy[] {
  return policies.filter((p) => {
    const rc = riskClasses.find((r) => r.riskCode === p.riskCode);
    if (!rc) return false;
    if (claimType === "Motor") return p.businessLine === "Motor";
    if (claimType === "Medical") return p.businessLine === "Medical";
    const classified = classifyRiskClass(rc);
    if (claimType === "Marine") return classified === "Marine";
    if (claimType === "WIBA") return classified === "WIBA";
    return p.businessLine === "Miscellaneous" && classified === null;
  });
}

export function classifyClaimType(claim: Claim, riskClasses: RiskClass[]): ClaimType {
  if (claim.businessLine === "Motor") return "Motor";
  if (claim.businessLine === "Medical") return "Medical";
  const rc = riskClasses.find((r) => r.riskCode === claim.riskCode);
  return (rc && classifyRiskClass(rc)) ?? "Miscellaneous";
}
