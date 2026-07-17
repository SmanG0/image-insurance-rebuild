import { generateText } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

type DraftRequest =
  | {
      kind: "policy-communication";
      clientName?: string;
      insurerName?: string;
      policyNo?: string;
      riskClass?: string;
      businessType?: string;
      communicationTo?: "Insurer" | "Client";
    }
  | {
      kind: "claim-communication";
      clientName?: string;
      insurerName?: string;
      vehicleRegNo?: string;
      dateOfLoss?: string;
      claimNo?: string;
      communicationTo?: "Insurer" | "Client";
    }
  | {
      kind: "client-portfolio-summary";
      clientName?: string;
      policyCount?: number;
      claimCount?: number;
      claims?: { businessLine: string; date: string; claimedAmount: number; status: string }[];
      policies?: { riskClass: string; insurer: string; expiryDate: string }[];
    }
  | {
      kind: "document-nudge";
      clientName?: string;
      claimNo?: string;
      missingDocuments?: string[];
    };

function buildPrompt(body: DraftRequest): { system: string; user: string } {
  if (body.kind === "policy-communication") {
    return {
      system:
        "You are an experienced insurance broker's back-office assistant in Nairobi, Kenya, drafting formal but warm correspondence on behalf of Image Insurance Brokers Ltd. Keep letters concise (120-180 words), professional, and specific to the details given. Do not invent facts not provided. Output only the letter body text, no subject line or salutname placeholders beyond 'Dear Sir/Madam,' and a sign-off.",
      user: `Draft a ${body.businessType ?? ""} policy communication letter addressed to the ${body.communicationTo ?? "Client"}.
Client: ${body.clientName ?? "N/A"}
Insurer: ${body.insurerName ?? "N/A"}
Policy No: ${body.policyNo ?? "N/A"}
Risk Class: ${body.riskClass ?? "N/A"}`,
    };
  }
  if (body.kind === "claim-communication") {
    return {
      system:
        "You are an experienced insurance broker's back-office assistant in Nairobi, Kenya, drafting formal correspondence about a motor claim on behalf of Image Insurance Brokers Ltd. Keep it concise (100-160 words), factual, and professional. Do not invent facts not provided. Output only the letter body text.",
      user: `Draft a claim notification letter addressed to the ${body.communicationTo ?? "Insurer"}.
Client: ${body.clientName ?? "N/A"}
Insurer: ${body.insurerName ?? "N/A"}
Vehicle Reg No: ${body.vehicleRegNo ?? "N/A"}
Date of Loss: ${body.dateOfLoss ?? "N/A"}
Claim No: ${body.claimNo ?? "N/A"}`,
    };
  }
  if (body.kind === "client-portfolio-summary") {
    const claimLines = (body.claims ?? [])
      .map((c) => `- ${c.date}: ${c.businessLine} claim, KSHS ${c.claimedAmount.toLocaleString()}, status ${c.status}`)
      .join("\n");
    const policyLines = (body.policies ?? [])
      .map((p) => `- ${p.riskClass} with ${p.insurer}, expires ${p.expiryDate}`)
      .join("\n");
    return {
      system:
        "You are an insurance broker's back-office analyst. Summarize a client's portfolio for a staff member glancing at their record. 2-4 sentences, plain language, call out anything a broker should notice (frequent claims, upcoming renewals, large sums). Do not invent facts beyond what's given.",
      user: `Client: ${body.clientName ?? "N/A"}
Policies (${body.policyCount ?? 0}):
${policyLines || "None"}

Claims (${body.claimCount ?? 0}):
${claimLines || "None"}`,
    };
  }
  // document-nudge
  return {
    system:
      "You are an insurance broker's back-office assistant. Draft a short, polite nudge message (60-100 words) to a client asking them to submit specific missing documents for their claim. Plain language, no legalese, one clear call to action.",
    user: `Client: ${body.clientName ?? "N/A"}
Claim No: ${body.claimNo ?? "N/A"}
Missing Documents: ${(body.missingDocuments ?? []).join(", ") || "None specified"}`,
  };
}

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY && !process.env.AI_GATEWAY_API_KEY && !process.env.VERCEL_OIDC_TOKEN) {
    return NextResponse.json(
      {
        error:
          "AI drafting isn't configured yet — set ANTHROPIC_API_KEY in .env.local, or set AI_GATEWAY_API_KEY / run `vercel link && vercel env pull .env.local` to use the Vercel AI Gateway instead, then restart the dev server.",
      },
      { status: 501 }
    );
  }

  let body: DraftRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { system, user } = buildPrompt(body);

  try {
    const { text } = await generateText({
      model: process.env.ANTHROPIC_API_KEY ? anthropic("claude-sonnet-5") : "anthropic/claude-sonnet-5",
      system,
      prompt: user,
    });
    return NextResponse.json({ text });
  } catch (err) {
    const message = err instanceof Error ? err.message : "AI draft failed.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
