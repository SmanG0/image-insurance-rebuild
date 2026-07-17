"use client";

import { AppPageShell, type PageNavSection } from "@/components/pageshell/AppPageShell";
import { AuditLogPreview, BackupDialog, CompactRepairDialog, RestoreDialog } from "@/components/system/SystemDialogs";
import { CompanySetup } from "@/components/system/CompanySetup";
import { UserRoles } from "@/components/system/UserRoles";
import { ResetDemoData } from "@/components/system/ResetDemoData";

const SECTIONS: PageNavSection[] = [
  {
    label: "Setup",
    items: [
      { key: "company", label: "Company Setup", content: <CompanySetup /> },
      { key: "roles", label: "User Roles", content: <UserRoles /> },
    ],
  },
  {
    label: "Utilities",
    items: [
      { key: "backup", label: "Backup", content: <BackupDialog windowId="page-system-backup" /> },
      { key: "restore", label: "Restore", content: <RestoreDialog windowId="page-system-restore" /> },
      { key: "compact", label: "Compact / Repair", content: <CompactRepairDialog windowId="page-system-compact" /> },
      { key: "audit", label: "Audit Log", content: <AuditLogPreview /> },
      { key: "reset", label: "Reset Demo Data", content: <ResetDemoData /> },
    ],
  },
];

export default function SystemPage() {
  return <AppPageShell title="System" sections={SECTIONS} defaultKey="company" />;
}
