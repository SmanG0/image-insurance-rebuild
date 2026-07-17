"use client";

import { useDb } from "@/lib/store/useDb";
import type { Insurer } from "@/lib/types";
import { MasterScreen } from "./MasterScreen";
import { Field, GroupBox, RetroInput } from "@/components/controls/Retro";

export function InsurersMaster() {
  const insurers = useDb((s) => s.insurers);
  const addInsurer = useDb((s) => s.addInsurer);
  const updateInsurer = useDb((s) => s.updateInsurer);

  return (
    <MasterScreen<Insurer>
      title="Insurers Master"
      records={insurers}
      searchKeys={["name", "shortName", "town"]}
      recordLabel={(i) => i.name}
      columns={[
        { key: "shortName", label: "Short Name", width: 100 },
        { key: "name", label: "Insurer Name", width: 260 },
        { key: "town", label: "Town", width: 120 },
        { key: "telephone", label: "Telephone" },
      ]}
      emptyRecord={() => ({ shortName: "", name: "" })}
      onSave={(record) => (record.id === -1 ? addInsurer(record) : updateInsurer(record))}
      renderForm={(insurer, editing, onChange) => (
        <GroupBox legend="Insurer Details" className="max-w-xl">
          <Field label="Short Name">
            <RetroInput disabled={!editing} value={insurer.shortName} onChange={(e) => onChange({ shortName: e.target.value })} />
          </Field>
          <Field label="Insurer Name">
            <RetroInput className="w-full" disabled={!editing} value={insurer.name} onChange={(e) => onChange({ name: e.target.value })} />
          </Field>
          <Field label="Contact Person">
            <RetroInput disabled={!editing} value={insurer.contactPerson ?? ""} onChange={(e) => onChange({ contactPerson: e.target.value })} />
          </Field>
          <Field label="Ledger Name">
            <RetroInput disabled={!editing} value={insurer.ledgerName ?? ""} onChange={(e) => onChange({ ledgerName: e.target.value })} />
          </Field>
          <Field label="PIN">
            <RetroInput disabled={!editing} value={insurer.pin ?? ""} onChange={(e) => onChange({ pin: e.target.value })} />
          </Field>
          <Field label="Address">
            <RetroInput className="w-full" disabled={!editing} value={insurer.address1 ?? ""} onChange={(e) => onChange({ address1: e.target.value })} />
          </Field>
          <Field label="Town">
            <RetroInput disabled={!editing} value={insurer.town ?? ""} onChange={(e) => onChange({ town: e.target.value })} />
          </Field>
          <Field label="P.O. Box">
            <RetroInput disabled={!editing} value={insurer.poBox ?? ""} onChange={(e) => onChange({ poBox: e.target.value })} />
          </Field>
          <Field label="Telephone">
            <RetroInput disabled={!editing} value={insurer.telephone ?? ""} onChange={(e) => onChange({ telephone: e.target.value })} />
          </Field>
          <Field label="Email">
            <RetroInput className="w-full" disabled={!editing} value={insurer.email ?? ""} onChange={(e) => onChange({ email: e.target.value })} />
          </Field>
        </GroupBox>
      )}
    />
  );
}
