"use client";

import { useState } from "react";
import { useDb } from "@/lib/store/useDb";
import { useWindows } from "@/lib/store/useWindows";
import type { RiskClass } from "@/lib/types";
import { MasterScreen } from "./MasterScreen";
import { Field, GroupBox, RetroButton, RetroCheckbox, RetroInput, RetroSelect, TabbedPane, formatMoney } from "@/components/controls/Retro";
import { AddClausePopup } from "./AddClausePopup";

type RiskClassRow = RiskClass & { id: number };

function toRow(rc: RiskClass): RiskClassRow {
  return { ...rc, id: rc.riskCode };
}

export function RiskClassesMaster() {
  const riskClasses = useDb((s) => s.riskClasses);
  const premiumSchedule = useDb((s) => s.premiumScheduleCharges);
  const clauses = useDb((s) => s.riskClauses);
  const addRiskClass = useDb((s) => s.addRiskClass);
  const updateRiskClass = useDb((s) => s.updateRiskClass);
  const openWindow = useWindows((s) => s.openWindow);
  const [tab, setTab] = useState("Risk Note Details");

  return (
    <MasterScreen<RiskClassRow>
      title="Risk Classes Master"
      records={riskClasses.map(toRow)}
      searchKeys={["description", "shortName"]}
      recordLabel={(r) => `Risk Code ${r.riskCode} — ${r.description}`}
      columns={[
        { key: "riskCode", label: "Code", width: 60 },
        { key: "shortName", label: "Short Name", width: 90 },
        { key: "description", label: "Description", width: 220 },
        { key: "businessLine", label: "Business Line", width: 120 },
        { key: "brokerCommRate", label: "Broker Comm %", render: (r) => formatMoney(r.brokerCommRate) },
      ]}
      emptyRecord={() => ({
        riskCode: 0,
        shortName: "",
        description: "",
        businessLine: "Miscellaneous",
        isBinder: false,
        isInactive: false,
        brokerCommRate: 0,
        agencyCommRate: 0,
        directCommRate: 0,
        binderCommRate: 0,
      })}
      onSave={(record) => {
        const { id: _rowId, ...rc } = record;
        void _rowId;
        if (record.id === -1) addRiskClass(rc);
        else updateRiskClass(rc);
      }}
      renderForm={(rc, editing, onChange) => {
        const charges = premiumSchedule.filter((c) => c.riskCode === rc.riskCode).sort((a, b) => a.sortOrder - b.sortOrder);
        const rcClauses = clauses.filter((c) => c.riskCode === rc.riskCode);
        return (
          <div>
            <GroupBox legend="Risk Class">
              <div className="grid grid-cols-2 gap-x-4">
                <Field label="Risk Code">
                  <RetroInput disabled value={rc.riskCode} />
                </Field>
                <Field label="Short Name">
                  <RetroInput disabled={!editing} value={rc.shortName} onChange={(e) => onChange({ shortName: e.target.value })} />
                </Field>
                <Field label="Description">
                  <RetroInput className="w-full" disabled={!editing} value={rc.description} onChange={(e) => onChange({ description: e.target.value })} />
                </Field>
                <Field label="Business Line">
                  <RetroSelect disabled={!editing} value={rc.businessLine} onChange={(e) => onChange({ businessLine: e.target.value as RiskClass["businessLine"] })}>
                    <option>Motor</option>
                    <option>Marine</option>
                    <option>Medical</option>
                    <option>Miscellaneous</option>
                  </RetroSelect>
                </Field>
                <Field label="Broker Comm %">
                  <RetroInput type="number" disabled={!editing} value={rc.brokerCommRate} onChange={(e) => onChange({ brokerCommRate: Number(e.target.value) })} />
                </Field>
                <Field label="Direct Comm %">
                  <RetroInput type="number" disabled={!editing} value={rc.directCommRate} onChange={(e) => onChange({ directCommRate: Number(e.target.value) })} />
                </Field>
              </div>
              <div className="flex gap-4 mt-1">
                <RetroCheckbox label="Is Binder?" disabled={!editing} checked={rc.isBinder} onChange={(e) => onChange({ isBinder: e.target.checked })} />
                <RetroCheckbox label="Is Inactive?" disabled={!editing} checked={rc.isInactive} onChange={(e) => onChange({ isInactive: e.target.checked })} />
              </div>
            </GroupBox>

            <div className="mt-3">
              <TabbedPane tabs={["Risk Note Details", "Premium Schedule", "Clauses"]} active={tab} onChange={setTab}>
                {tab === "Risk Note Details" && (
                  <div className="text-sm text-gray-700">
                    Cover Summary, Drivers, Use, Vessel and other Risk Note memo templates for{" "}
                    <strong>{rc.description}</strong> are generated from this risk class when a Debit Note is
                    printed. Renewal Letter Format: <strong>{rc.renewalLetterFormat ?? "—"}</strong>.
                  </div>
                )}
                {tab === "Premium Schedule" && (
                  <table className="retro-grid">
                    <thead>
                      <tr>
                        <th>Charge Type</th>
                        <th>Rate %</th>
                        <th>Free Limit</th>
                        <th>Min. Premium</th>
                        <th>Prorate?</th>
                      </tr>
                    </thead>
                    <tbody>
                      {charges.map((c) => (
                        <tr key={c.chargeType}>
                          <td>{c.chargeType}</td>
                          <td>{c.ratePct}</td>
                          <td>{c.freeLimit ? formatMoney(c.freeLimit) : ""}</td>
                          <td>{c.minimumPremium ? formatMoney(c.minimumPremium) : ""}</td>
                          <td>{c.isProrate ? "Yes" : "No"}</td>
                        </tr>
                      ))}
                      {charges.length === 0 && (
                        <tr>
                          <td colSpan={5} className="text-center text-gray-500 py-2">
                            No premium schedule configured for this risk class.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                )}
                {tab === "Clauses" && (
                  <div>
                    <ul className="list-disc pl-5 text-sm mb-2">
                      {rcClauses.map((c) => (
                        <li key={c.clauseCode}>{c.clauseName}</li>
                      ))}
                      {rcClauses.length === 0 && <li className="text-gray-500 list-none">No clauses on file.</li>}
                    </ul>
                    <RetroButton
                      onClick={() => {
                        const popupId = `add-clause-${rc.riskCode}`;
                        openWindow({
                          id: popupId,
                          title: "Add Clause",
                          width: 460,
                          height: 300,
                          content: <AddClausePopup windowId={popupId} riskCode={rc.riskCode} />,
                        });
                      }}
                    >
                      Add Clause
                    </RetroButton>
                  </div>
                )}
              </TabbedPane>
            </div>
          </div>
        );
      }}
    />
  );
}
