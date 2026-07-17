"use client";

import { useState } from "react";
import { useWindows } from "@/lib/store/useWindows";
import { RetroButton } from "@/components/controls/Retro";

function ActionDialog({ windowId, message, action }: { windowId: string; message: string; action: string }) {
  const closeWindow = useWindows((s) => s.closeWindow);
  const [done, setDone] = useState(false);

  return (
    <div className="p-4 flex flex-col items-center gap-3">
      {!done ? (
        <>
          <div className="text-sm text-center">{message}</div>
          <div className="flex gap-2">
            <RetroButton onClick={() => closeWindow(windowId)}>Cancel</RetroButton>
            <RetroButton onClick={() => setDone(true)}>{action}</RetroButton>
          </div>
        </>
      ) : (
        <>
          <div className="text-sm text-center font-bold">
            {action} completed successfully.
          </div>
          <RetroButton onClick={() => closeWindow(windowId)}>OK</RetroButton>
        </>
      )}
    </div>
  );
}

export function BackupDialog({ windowId }: { windowId: string }) {
  return <ActionDialog windowId={windowId} message="This will take a full backup of the current company database." action="Backup" />;
}

export function RestoreDialog({ windowId }: { windowId: string }) {
  return <ActionDialog windowId={windowId} message="This will restore the database from the last backup file." action="Restore" />;
}

export function CompactRepairDialog({ windowId }: { windowId: string }) {
  return <ActionDialog windowId={windowId} message="This will compact and repair the database file." action="Compact & Repair" />;
}

export function AuditLogPreview() {
  return (
    <div className="p-4 text-sm">
      <div className="font-bold mb-2">Audit Log Preview</div>
      <p className="text-gray-600 mb-2">
        In this demo the audit log has no entries yet — every create/edit/delete you perform in this session would
        append here in the real system, and (unlike the legacy Smart Insure system) would be append-only and
        non-purgeable, per the broker&apos;s explicit request.
      </p>
      <table className="retro-grid">
        <thead>
          <tr>
            <th>Timestamp</th>
            <th>Table</th>
            <th>Action</th>
            <th>Changed By</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td colSpan={4} className="text-center text-gray-500 py-3">
              No changes logged yet.
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
