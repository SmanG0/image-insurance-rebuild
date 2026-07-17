"use client";

import { EmptyState } from "@/components/controls/Retro";

export function ComingSoonPanel({ feature }: { feature: string }) {
  return (
    <EmptyState
      title={feature}
      message="This area isn't built out in this demo yet — everything core to underwriting, claims, masters, and automations is live and working."
    />
  );
}
