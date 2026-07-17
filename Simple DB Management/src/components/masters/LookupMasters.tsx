"use client";

import { useDb } from "@/lib/store/useDb";
import type { RiskClause } from "@/lib/types";
import { LookupListView } from "./LookupListView";
import { MasterScreen } from "./MasterScreen";
import { Field, GroupBox, RetroInput, RetroSelect } from "@/components/controls/Retro";

export function VehicleMakesList() {
  const vehicleMakes = useDb((s) => s.vehicleMakes);
  return (
    <LookupListView
      title="Vehicle Make Name Master (demo subset — real system has 726 records)"
      records={vehicleMakes}
      searchKeys={["name"]}
      columns={[
        { key: "id", label: "Code", width: 80 },
        { key: "name", label: "Make Name" },
      ]}
    />
  );
}

export function VehicleBodiesList() {
  const vehicleBodies = useDb((s) => s.vehicleBodies);
  return (
    <LookupListView
      title="Vehicle Body Name Master (demo subset — real system has 33 records)"
      records={vehicleBodies}
      searchKeys={["name"]}
      columns={[
        { key: "id", label: "Code", width: 80 },
        { key: "name", label: "Body Name" },
      ]}
    />
  );
}

export function CoverTypesList() {
  const coverTypes = useDb((s) => s.coverTypes);
  return (
    <LookupListView
      title="Cover Types Master"
      records={coverTypes}
      searchKeys={["name"]}
      columns={[
        { key: "id", label: "Code", width: 80 },
        { key: "name", label: "Cover Type" },
        { key: "businessLine", label: "Business Line" },
      ]}
    />
  );
}

export function PolicyStatusList() {
  const policyStatuses = useDb((s) => s.policyStatuses);
  return (
    <LookupListView
      title="Policy Status Name Master"
      records={policyStatuses}
      searchKeys={["name"]}
      columns={[
        { key: "id", label: "Code", width: 80 },
        { key: "name", label: "Status Name" },
      ]}
    />
  );
}

type RiskClauseRow = RiskClause & { id: number };

function toClauseRow(c: RiskClause): RiskClauseRow {
  return { ...c, id: c.clauseCode };
}

export function RiskClausesList() {
  const riskClauses = useDb((s) => s.riskClauses);
  const riskClasses = useDb((s) => s.riskClasses);
  const addRiskClause = useDb((s) => s.addRiskClause);
  const updateRiskClause = useDb((s) => s.updateRiskClause);
  const deleteRiskClause = useDb((s) => s.deleteRiskClause);

  return (
    <MasterScreen<RiskClauseRow>
      title="Risk Clauses Master (demo subset — real system has 947 records)"
      records={riskClauses.map(toClauseRow)}
      searchKeys={["clauseName"]}
      recordLabel={(c) => c.clauseName}
      columns={[
        { key: "clauseCode", label: "Code", width: 70 },
        {
          key: "riskCode",
          label: "Risk Class",
          width: 220,
          render: (c) => riskClasses.find((r) => r.riskCode === c.riskCode)?.description ?? String(c.riskCode),
        },
        { key: "clauseName", label: "Clause" },
      ]}
      emptyRecord={() => ({ clauseCode: 0, riskCode: riskClasses[0]?.riskCode ?? 0, clauseName: "", clauseDescription: "" })}
      onSave={(record) => {
        const { id: _rowId, ...clause } = record;
        void _rowId;
        if (record.id === -1) addRiskClause(clause);
        else updateRiskClause(clause);
      }}
      onDelete={(id) => deleteRiskClause(id)}
      renderForm={(c, editing, onChange) => (
        <GroupBox legend="Risk Clause" className="max-w-xl">
          <Field label="Risk Class">
            <RetroSelect
              disabled={!editing}
              value={c.riskCode}
              onChange={(e) => onChange({ riskCode: Number(e.target.value) })}
            >
              {riskClasses.map((rc) => (
                <option key={rc.riskCode} value={rc.riskCode}>
                  {rc.description}
                </option>
              ))}
            </RetroSelect>
          </Field>
          <Field label="Clause Name">
            <RetroInput className="w-full" disabled={!editing} value={c.clauseName} onChange={(e) => onChange({ clauseName: e.target.value })} />
          </Field>
          <Field label="Description">
            <textarea
              className="retro-input w-full"
              rows={4}
              disabled={!editing}
              value={c.clauseDescription ?? ""}
              onChange={(e) => onChange({ clauseDescription: e.target.value })}
            />
          </Field>
        </GroupBox>
      )}
    />
  );
}

export function ClaimCategoriesList() {
  const claimCategories = useDb((s) => s.claimCategories);
  return (
    <LookupListView
      title="Claim Category Master"
      records={claimCategories}
      searchKeys={["name"]}
      columns={[
        { key: "id", label: "Code", width: 80 },
        { key: "name", label: "Claim Category" },
      ]}
    />
  );
}

export function DocumentsList() {
  const documents = useDb((s) => s.documents);
  return (
    <LookupListView
      title="Document Catalog"
      records={documents}
      searchKeys={["name"]}
      columns={[
        { key: "id", label: "Code", width: 80 },
        { key: "name", label: "Document Name" },
      ]}
    />
  );
}
