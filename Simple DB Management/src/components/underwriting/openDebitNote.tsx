import type { useWindows } from "@/lib/store/useWindows";
import type { TransactionType } from "@/lib/types";
import { DebitNote } from "./DebitNote";

type OpenWindowFn = ReturnType<typeof useWindows.getState>["openWindow"];

let counter = 0;

export function openDebitNote(openWindow: OpenWindowFn, policyId: number, businessType: TransactionType) {
  const windowId = `debit-note-${policyId}-${businessType}-${counter++}`;
  openWindow({
    id: windowId,
    title: `Debit Note - ${businessType} Policy`,
    width: 760,
    height: 620,
    content: <DebitNote policyId={policyId} businessType={businessType} windowId={windowId} />,
  });
}
