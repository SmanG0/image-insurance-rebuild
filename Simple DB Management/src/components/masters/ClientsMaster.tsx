"use client";

import { useDb } from "@/lib/store/useDb";
import type { Client } from "@/lib/types";
import { MasterScreen } from "./MasterScreen";
import { Field, GroupBox, RetroCheckbox, RetroInput, RetroSelect } from "@/components/controls/Retro";

export function ClientsMaster() {
  const clients = useDb((s) => s.clients);
  const insurers = useDb((s) => s.insurers);
  const addClient = useDb((s) => s.addClient);
  const updateClient = useDb((s) => s.updateClient);

  return (
    <MasterScreen<Client>
      title="Clients Master"
      records={clients}
      searchKeys={["clientName", "pin", "town"]}
      recordLabel={(c) => c.clientName}
      columns={[
        { key: "clientName", label: "Client Name", width: 260 },
        { key: "category", label: "Category", width: 90 },
        { key: "town", label: "Town", width: 120 },
        { key: "pin", label: "PIN" },
        { key: "isInactive", label: "Inactive?", render: (c) => (c.isInactive ? "Yes" : "") },
      ]}
      emptyRecord={() => ({
        category: "Individual",
        clientGroup: "Sundry Debtors",
        clientName: "",
        isInactive: false,
      })}
      onSave={(record) => (record.id === -1 ? addClient(record) : updateClient(record))}
      renderForm={(client, editing, onChange) => (
        <div className="grid grid-cols-2 gap-4">
          <GroupBox legend="Client Details">
            <Field label="Category">
              <RetroSelect
                disabled={!editing}
                value={client.category}
                onChange={(e) => onChange({ category: e.target.value as Client["category"] })}
              >
                <option>Individual</option>
                <option>Company</option>
              </RetroSelect>
            </Field>
            <Field label="Client Group">
              <RetroInput disabled={!editing} value={client.clientGroup} onChange={(e) => onChange({ clientGroup: e.target.value })} />
            </Field>
            {client.category === "Individual" && (
              <>
                <Field label="Title">
                  <RetroInput disabled={!editing} value={client.title ?? ""} onChange={(e) => onChange({ title: e.target.value })} />
                </Field>
                <Field label="First Name">
                  <RetroInput disabled={!editing} value={client.firstName ?? ""} onChange={(e) => onChange({ firstName: e.target.value })} />
                </Field>
              </>
            )}
            <Field label="Client Name">
              <RetroInput className="w-full" disabled={!editing} value={client.clientName} onChange={(e) => onChange({ clientName: e.target.value })} />
            </Field>
            <Field label="PIN">
              <RetroInput disabled={!editing} value={client.pin ?? ""} onChange={(e) => onChange({ pin: e.target.value })} />
            </Field>
          </GroupBox>
          <GroupBox legend="Contact Details">
            <Field label="Town">
              <RetroInput disabled={!editing} value={client.town ?? ""} onChange={(e) => onChange({ town: e.target.value })} />
            </Field>
            <Field label="P.O. Box">
              <RetroInput disabled={!editing} value={client.poBox ?? ""} onChange={(e) => onChange({ poBox: e.target.value })} />
            </Field>
            <Field label="Physical Address">
              <RetroInput className="w-full" disabled={!editing} value={client.physicalAddress ?? ""} onChange={(e) => onChange({ physicalAddress: e.target.value })} />
            </Field>
            <Field label="Telephone">
              <RetroInput disabled={!editing} value={client.telephone ?? ""} onChange={(e) => onChange({ telephone: e.target.value })} />
            </Field>
            <Field label="Mobile">
              <RetroInput disabled={!editing} value={client.mobile ?? ""} onChange={(e) => onChange({ mobile: e.target.value })} />
            </Field>
            <Field label="Email">
              <RetroInput className="w-full" disabled={!editing} value={client.email ?? ""} onChange={(e) => onChange({ email: e.target.value })} />
            </Field>
            <Field label="Preferred Insurer">
              <RetroSelect
                disabled={!editing}
                value={client.preferredInsurerId ?? ""}
                onChange={(e) => onChange({ preferredInsurerId: e.target.value ? Number(e.target.value) : undefined })}
              >
                <option value="">None</option>
                {insurers.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name}
                  </option>
                ))}
              </RetroSelect>
            </Field>
          </GroupBox>
          <GroupBox legend="Status" className="col-span-2">
            <RetroCheckbox
              label="In Active?"
              disabled={!editing}
              checked={client.isInactive}
              onChange={(e) => onChange({ isInactive: e.target.checked })}
            />
            {client.isInactive && (
              <Field label="Reason For In Active">
                <RetroInput
                  className="w-full"
                  disabled={!editing}
                  value={client.reasonForInactive ?? ""}
                  onChange={(e) => onChange({ reasonForInactive: e.target.value })}
                />
              </Field>
            )}
          </GroupBox>
        </div>
      )}
    />
  );
}
