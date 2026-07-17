import type { Client } from "@/lib/types";

/** Levenshtein edit distance between two strings. */
function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

/** Normalized similarity in [0, 1] — 1 means identical. */
function similarity(a: string, b: string): number {
  const normA = a.trim().toUpperCase();
  const normB = b.trim().toUpperCase();
  if (!normA || !normB) return 0;
  const maxLen = Math.max(normA.length, normB.length);
  return 1 - editDistance(normA, normB) / maxLen;
}

export interface DuplicateCandidate {
  clientA: Client;
  clientB: Client;
  nameSimilarity: number;
  reasons: string[];
}

/**
 * Real pairwise fuzzy match over the client list — name similarity via
 * Levenshtein distance, boosted by exact PIN or phone matches. No LLM
 * involved; this is a deterministic algorithm, which is the right tool
 * for structured-field matching (an LLM would just be slower and less
 * reliable at this specific job).
 */
export function findDuplicateCandidates(clients: Client[], threshold = 0.82): DuplicateCandidate[] {
  const results: DuplicateCandidate[] = [];
  for (let i = 0; i < clients.length; i++) {
    for (let j = i + 1; j < clients.length; j++) {
      const a = clients[i];
      const b = clients[j];
      const nameSim = similarity(a.clientName, b.clientName);
      const reasons: string[] = [];
      if (nameSim >= threshold) reasons.push(`Name ${(nameSim * 100).toFixed(0)}% similar`);
      if (a.pin && b.pin && a.pin.trim().toUpperCase() === b.pin.trim().toUpperCase()) reasons.push("Same PIN");
      if (a.mobile && b.mobile && a.mobile.trim() === b.mobile.trim()) reasons.push("Same mobile number");
      if (a.telephone && b.telephone && a.telephone.trim() === b.telephone.trim()) reasons.push("Same telephone");
      if (reasons.length > 0) {
        results.push({ clientA: a, clientB: b, nameSimilarity: nameSim, reasons });
      }
    }
  }
  return results.sort((a, b) => b.nameSimilarity - a.nameSimilarity);
}
