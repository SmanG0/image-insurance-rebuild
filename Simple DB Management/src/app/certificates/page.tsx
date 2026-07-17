"use client";

import { AppPageShell, type PageNavSection } from "@/components/pageshell/AppPageShell";
import { CertificateWorkbench } from "@/components/certificates/CertificateWorkbench";

const SECTIONS: PageNavSection[] = [
  {
    label: "Motor Certificates",
    items: [{ key: "certificates", label: "Generation & Register", content: <CertificateWorkbench /> }],
  },
];

export default function CertificatesPage() {
  return <AppPageShell title="Certificates" sections={SECTIONS} defaultKey="certificates" />;
}
