"use client";

import { AppPageShell, type PageNavSection } from "@/components/pageshell/AppPageShell";
import { ReportsDialog } from "@/components/reports/ReportsDialog";

const SECTIONS: PageNavSection[] = [
  {
    label: "Reports",
    items: [{ key: "reports", label: "Report Dialog", content: <ReportsDialog /> }],
  },
];

export default function ReportsPage() {
  return <AppPageShell title="Reports" sections={SECTIONS} defaultKey="reports" />;
}
