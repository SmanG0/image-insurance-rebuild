"use client";

import { useState } from "react";
import { useDb } from "@/lib/store/useDb";
import { useWindows } from "@/lib/store/useWindows";
import type { BusinessLine, Client, Policy } from "@/lib/types";
import { Field, FormCaption, GroupBox, RetroButton, RetroCheckbox, RetroInput, RetroSelect } from "@/components/controls/Retro";
import { addYears, daysBetween, formatDisplayDate, todayISO } from "@/lib/calculations/dateMath";
import { ClientBrowsePopup } from "./ClientBrowsePopup";
import { Toolbar } from "@/components/window/Toolbar";
import { openDebitNote } from "./openDebitNote";

export function PolicyCreation({ businessLine, windowId }: { businessLine: BusinessLine; windowId: string }) {
  const allRiskClasses = useDb((s) => s.riskClasses);
  const insurers = useDb((s) => s.insurers);
  const agents = useDb((s) => s.agents);
  const allCoverTypes = useDb((s) => s.coverTypes);
  const addPolicy = useDb((s) => s.addPolicy);
  const openWindow = useWindows((s) => s.openWindow);
  const closeWindow = useWindows((s) => s.closeWindow);

  const coverTypes = allCoverTypes.filter((c) => c.businessLine === businessLine);
  const relevantRiskClasses = allRiskClasses.filter((rc) =>
    rc.isInactive ? false : businessLine === "Marine" ? rc.shortName.startsWith("MAR") : rc.businessLine === businessLine
  );

  const [client, setClient] = useState<Client | null>(null);
  const [fileRefNo, setFileRefNo] = useState("");
  const [insuredName, setInsuredName] = useState("");
  const [agentId, setAgentId] = useState<number>(1);
  const [riskCode, setRiskCode] = useState<number>(relevantRiskClasses[0]?.riskCode ?? 0);
  const [coverTypeId, setCoverTypeId] = useState<number>(coverTypes[0]?.id ?? 0);
  const [insurerId, setInsurerId] = useState<number>(insurers[0]?.id ?? 0);
  const [commencementDate, setCommencementDate] = useState(todayISO());
  const [expiryDate, setExpiryDate] = useState(addYears(todayISO(), 1));
  const [isCancel, setIsCancel] = useState(false);
  const [remarks, setRemarks] = useState("");

  const days = daysBetween(commencementDate, expiryDate);

  function refreshExpiry() {
    setExpiryDate(addYears(commencementDate, 1));
  }

  function openClientBrowse() {
    const popupId = `client-browse-${windowId}`;
    openWindow({
      id: popupId,
      title: "Browse Client Name",
      width: 520,
      height: 420,
      content: (
        <ClientBrowsePopup
          windowId={popupId}
          onSelect={(c) => {
            setClient(c);
            setInsuredName(c.clientName);
          }}
        />
      ),
    });
  }

  function handleSave() {
    if (!client) {
      window.alert("Please select a Client before saving.");
      return;
    }
    const policy: Omit<Policy, "id"> = {
      fileRefNo: fileRefNo || `${businessLine.toUpperCase()}/${client.id}/${Date.now().toString().slice(-4)}`,
      policyNo: fileRefNo || "T.B.A",
      businessLine,
      clientId: client.id,
      insuredName,
      agentId,
      riskCode,
      coverTypeId,
      insurerId,
      branchId: 1,
      policyStatusId: 1,
      commencementDate,
      expiryDate,
      isCancelled: isCancel,
      isRenewable: true,
      calcProrata: true,
      remarks,
    };
    const saved = addPolicy(policy);
    closeWindow(windowId);
    openDebitNote(openWindow, saved.id, "New");
  }

  return (
    <div className="flex flex-col h-full">
      <FormCaption line={businessLine}>Policy Creation - {businessLine} Policy</FormCaption>
      <Toolbar onSave={handleSave} editing onClose={() => closeWindow(windowId)} />
      <div className="p-3 overflow-auto flex-1">
        <GroupBox legend={`Policy Creation — ${businessLine} Policy`}>
          <div className="grid grid-cols-2 gap-x-6">
            <Field label="File Ref No">
              <RetroInput className="w-full" value={fileRefNo} onChange={(e) => setFileRefNo(e.target.value)} />
            </Field>
            <Field label="Client Name">
              <div className="flex gap-1">
                <RetroInput className="flex-1" readOnly value={client?.clientName ?? ""} />
                <RetroButton onClick={openClientBrowse}>...</RetroButton>
              </div>
            </Field>
            <Field label="Insured">
              <RetroInput className="w-full" value={insuredName} onChange={(e) => setInsuredName(e.target.value)} />
            </Field>
            <Field label="Insurer">
              <RetroSelect value={insurerId} onChange={(e) => setInsurerId(Number(e.target.value))}>
                {insurers.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name}
                  </option>
                ))}
              </RetroSelect>
            </Field>
            <Field label="Risk Class">
              <RetroSelect value={riskCode} onChange={(e) => setRiskCode(Number(e.target.value))}>
                {relevantRiskClasses.map((rc) => (
                  <option key={rc.riskCode} value={rc.riskCode}>
                    {rc.description}
                  </option>
                ))}
              </RetroSelect>
            </Field>
            <Field label="Cover Type">
              <RetroSelect value={coverTypeId} onChange={(e) => setCoverTypeId(Number(e.target.value))}>
                {coverTypes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </RetroSelect>
            </Field>
            <Field label="Agent">
              <RetroSelect value={agentId} onChange={(e) => setAgentId(Number(e.target.value))}>
                {agents.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </RetroSelect>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-x-6 mt-2">
            <Field label="Commencement Date">
              <RetroInput
                type="date"
                value={commencementDate}
                onChange={(e) => setCommencementDate(e.target.value)}
                onBlur={refreshExpiry}
              />
            </Field>
            <Field label="Expiry Date">
              <div className="flex gap-1 items-center">
                <RetroInput type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
                <RetroButton onClick={refreshExpiry}>Refresh</RetroButton>
              </div>
            </Field>
            <Field label="Days">
              <RetroInput disabled value={days} />
            </Field>
            <Field label="">
              <RetroCheckbox label="Is Cancel?" checked={isCancel} onChange={(e) => setIsCancel(e.target.checked)} />
            </Field>
          </div>
          <Field label="Remarks">
            <RetroInput className="w-full" value={remarks} onChange={(e) => setRemarks(e.target.value)} />
          </Field>
          <div className="text-xs text-gray-600 mt-2">
            Commencement {formatDisplayDate(commencementDate)} to {formatDisplayDate(expiryDate)} ({days} days)
          </div>
        </GroupBox>
      </div>
    </div>
  );
}
