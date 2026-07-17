"use client";

import { useDb } from "@/lib/store/useDb";
import type { Agent } from "@/lib/types";
import { MasterScreen } from "./MasterScreen";
import { Field, GroupBox, RetroInput, formatMoney } from "@/components/controls/Retro";

export function AgentsMaster() {
  const agents = useDb((s) => s.agents);
  const riskClasses = useDb((s) => s.riskClasses);
  const addAgent = useDb((s) => s.addAgent);
  const updateAgent = useDb((s) => s.updateAgent);

  return (
    <MasterScreen<Agent>
      title="Agents Master"
      records={agents}
      searchKeys={["name", "agentCode"]}
      recordLabel={(a) => a.name}
      columns={[
        { key: "agentCode", label: "Agent Code", width: 100 },
        { key: "name", label: "Agent Name", width: 240 },
        { key: "contactPerson", label: "Contact Person", width: 160 },
        { key: "telephone", label: "Telephone" },
      ]}
      emptyRecord={() => ({ agentCode: "", name: "" })}
      onSave={(record) => (record.id === -1 ? addAgent(record) : updateAgent(record))}
      renderForm={(agent, editing, onChange) => (
        <div className="grid grid-cols-2 gap-4">
          <GroupBox legend="Agent Details">
            <Field label="Agent Code">
              <RetroInput disabled={!editing} value={agent.agentCode} onChange={(e) => onChange({ agentCode: e.target.value })} />
            </Field>
            <Field label="Agent Name">
              <RetroInput className="w-full" disabled={!editing} value={agent.name} onChange={(e) => onChange({ name: e.target.value })} />
            </Field>
            <Field label="Contact Person">
              <RetroInput disabled={!editing} value={agent.contactPerson ?? ""} onChange={(e) => onChange({ contactPerson: e.target.value })} />
            </Field>
            <Field label="Telephone">
              <RetroInput disabled={!editing} value={agent.telephone ?? ""} onChange={(e) => onChange({ telephone: e.target.value })} />
            </Field>
            <Field label="Email">
              <RetroInput className="w-full" disabled={!editing} value={agent.email ?? ""} onChange={(e) => onChange({ email: e.target.value })} />
            </Field>
          </GroupBox>
          <GroupBox legend="Agent Commission Detail (by Risk Class)">
            <div className="overflow-auto" style={{ maxHeight: 220 }}>
              <table className="retro-grid">
                <thead>
                  <tr>
                    <th>Risk Class</th>
                    <th>Agent Comm %</th>
                    <th>Mgmt Fee %</th>
                  </tr>
                </thead>
                <tbody>
                  {riskClasses
                    .filter((rc) => !rc.isInactive)
                    .map((rc) => (
                      <tr key={rc.riskCode}>
                        <td>{rc.description}</td>
                        <td>{formatMoney(rc.brokerCommRate)}</td>
                        <td>0.00</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </GroupBox>
        </div>
      )}
    />
  );
}
