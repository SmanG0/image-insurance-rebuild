import { useDb } from "@/lib/store/useDb";
import type { RunLogEntry } from "@/lib/store/useAutomations";
import { daysBetween, todayISO } from "@/lib/calculations/dateMath";
import { findDuplicateCandidates } from "@/lib/calculations/duplicateDetection";

async function draftAi(context: Record<string, unknown> & { kind: string }): Promise<string | null> {
  try {
    const res = await fetch("/api/ai/draft", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(context),
    });
    const data = await res.json();
    if (!res.ok) return null;
    return data.text as string;
  } catch {
    return null;
  }
}

function log(level: RunLogEntry["level"], message: string): RunLogEntry {
  return { timestamp: new Date().toISOString(), level, message };
}

async function runRenewalReminders(): Promise<RunLogEntry[]> {
  const { policies, clients, insurers, riskClasses } = useDb.getState();
  const today = todayISO();
  const upcoming = policies.filter((p) => {
    const days = daysBetween(today, p.expiryDate);
    return days >= 0 && days <= 30;
  });

  const entries: RunLogEntry[] = [log("info", `Scanned ${policies.length} policies — ${upcoming.length} expiring within 30 days.`)];

  for (const p of upcoming.slice(0, 3)) {
    const client = clients.find((c) => c.id === p.clientId);
    const insurer = insurers.find((i) => i.id === p.insurerId);
    const riskClass = riskClasses.find((r) => r.riskCode === p.riskCode);
    const days = daysBetween(today, p.expiryDate);
    entries.push(log("flag", `${client?.clientName ?? "Unknown client"} — ${p.fileRefNo} expires in ${days} day(s).`));
    const draft = await draftAi({
      kind: "policy-communication",
      clientName: client?.clientName,
      insurerName: insurer?.name,
      policyNo: p.policyNo,
      riskClass: riskClass?.description,
      businessType: "Renewal",
      communicationTo: "Client",
    });
    if (draft) {
      entries.push(log("ai", `AI drafted renewal letter for ${client?.clientName} (${draft.slice(0, 80)}…)`));
    } else {
      entries.push(log("error", "AI draft unavailable — check AI Gateway configuration."));
    }
  }
  if (upcoming.length > 3) {
    entries.push(log("info", `${upcoming.length - 3} more policies queued (showing first 3 for this demo run).`));
  }
  return entries;
}

async function runDuplicateDetector(): Promise<RunLogEntry[]> {
  const { clients } = useDb.getState();
  const candidates = findDuplicateCandidates(clients);
  const entries: RunLogEntry[] = [log("info", `Compared ${clients.length} clients pairwise.`)];
  if (candidates.length === 0) {
    entries.push(log("info", "No likely duplicates found."));
  }
  for (const c of candidates.slice(0, 5)) {
    entries.push(
      log(
        "flag",
        `Possible duplicate: "${c.clientA.clientName}" vs "${c.clientB.clientName}" — ${c.reasons.join(", ")}.`
      )
    );
  }
  return entries;
}

async function runStaleReviewFlag(): Promise<RunLogEntry[]> {
  const { policies, clients } = useDb.getState();
  const today = todayISO();
  const stale = policies.filter((p) => p.policyStatusId === 1 && daysBetween(p.commencementDate, today) / 365 >= 2);
  const entries: RunLogEntry[] = [log("info", `Checked ${policies.length} active policies for review age.`)];
  for (const p of stale) {
    const client = clients.find((c) => c.id === p.clientId);
    const years = (daysBetween(p.commencementDate, today) / 365).toFixed(1);
    entries.push(log("flag", `${client?.clientName ?? "Unknown client"} — ${p.fileRefNo} has run ${years} years since commencement without a flagged review.`));
  }
  if (stale.length === 0) entries.push(log("info", "No stale policies found."));
  return entries;
}

async function runClaimDocumentNudge(): Promise<RunLogEntry[]> {
  const { claims, clients, claimDocumentChecks, documents } = useDb.getState();
  const pending = claims.filter((c) => c.claimStatus === "Pending");
  const entries: RunLogEntry[] = [log("info", `Checked ${pending.length} pending claim(s) for document completeness.`)];

  for (const claim of pending) {
    const checks = claimDocumentChecks.filter((d) => d.claimId === claim.id);
    const missing = checks.filter((d) => !d.isReceived).map((d) => documents.find((doc) => doc.id === d.documentId)?.name ?? "Unknown document");
    if (missing.length === 0) continue;
    const client = clients.find((c) => c.id === claim.clientId);
    entries.push(log("flag", `${claim.brokerClaimNo} (${client?.clientName ?? "Unknown"}) missing: ${missing.join(", ")}.`));
    const draft = await draftAi({ kind: "document-nudge", clientName: client?.clientName, claimNo: claim.brokerClaimNo, missingDocuments: missing });
    if (draft) {
      entries.push(log("ai", `AI drafted nudge for ${client?.clientName}: "${draft.slice(0, 90)}…"`));
    } else {
      entries.push(log("error", "AI draft unavailable — check AI Gateway configuration."));
    }
  }
  return entries;
}

const RUNNERS: Record<string, () => Promise<RunLogEntry[]>> = {
  "renewal-reminders": runRenewalReminders,
  "duplicate-detector": runDuplicateDetector,
  "stale-review-flag": runStaleReviewFlag,
  "claim-document-nudge": runClaimDocumentNudge,
};

export async function runAutomation(id: string): Promise<RunLogEntry[]> {
  const runner = RUNNERS[id];
  if (!runner) return [log("error", `No runner registered for "${id}".`)];
  return runner();
}
