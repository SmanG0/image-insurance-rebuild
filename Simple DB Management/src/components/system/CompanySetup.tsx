"use client";

import { useState } from "react";
import { useDb } from "@/lib/store/useDb";
import { Field, GroupBox, RetroButton, RetroInput } from "@/components/controls/Retro";
import { formatDisplayDate } from "@/lib/calculations/dateMath";

/** Company Setup — company details, branches, and financial periods.
 * v2: companies + branches + financial_periods. */
export function CompanySetup() {
  const companies = useDb((s) => s.companies);
  const branches = useDb((s) => s.branches);
  const periods = useDb((s) => s.financialPeriods);
  const updateCompany = useDb((s) => s.updateCompany);

  const company = companies[0];
  const [form, setForm] = useState(company);

  if (!company) return null;
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  return (
    <div className="flex flex-col h-full overflow-auto p-3 gap-3">
      <GroupBox legend="Company Details">
        <div className="grid grid-cols-2 gap-x-6">
          <Field label="Name">
            <RetroInput className="w-full" value={form.name} onChange={(e) => set({ name: e.target.value })} />
          </Field>
          <Field label="Print Name">
            <RetroInput className="w-full" value={form.printName ?? ""} onChange={(e) => set({ printName: e.target.value })} />
          </Field>
          <Field label="KRA PIN">
            <RetroInput value={form.pin ?? ""} onChange={(e) => set({ pin: e.target.value })} />
          </Field>
          <Field label="Town">
            <RetroInput value={form.town ?? ""} onChange={(e) => set({ town: e.target.value })} />
          </Field>
          <Field label="P.O. Box">
            <RetroInput value={form.poBox ?? ""} onChange={(e) => set({ poBox: e.target.value })} />
          </Field>
          <Field label="Telephone">
            <RetroInput value={form.telephone ?? ""} onChange={(e) => set({ telephone: e.target.value })} />
          </Field>
          <Field label="Email">
            <RetroInput className="w-full" value={form.email ?? ""} onChange={(e) => set({ email: e.target.value })} />
          </Field>
        </div>
        <div className="mt-2">
          <RetroButton onClick={() => updateCompany(form)}>Save Company</RetroButton>
        </div>
      </GroupBox>

      <GroupBox legend="Branches">
        <table className="retro-grid">
          <thead>
            <tr>
              <th style={{ width: 80 }}>Code</th>
              <th>Branch Name</th>
            </tr>
          </thead>
          <tbody>
            {branches.map((b) => (
              <tr key={b.id}>
                <td className="font-mono">{b.code}</td>
                <td>{b.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </GroupBox>

      <GroupBox legend="Financial Periods">
        <table className="retro-grid">
          <thead>
            <tr>
              <th>Period</th>
              <th style={{ width: 110 }}>Starts</th>
              <th style={{ width: 110 }}>Ends</th>
              <th style={{ width: 90 }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {periods.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{formatDisplayDate(p.startsOn)}</td>
                <td>{formatDisplayDate(p.endsOn)}</td>
                <td>
                  <span
                    className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
                    style={{ background: p.isClosed ? "#6b7280" : "#1f7a3f", color: "#fff" }}
                  >
                    {p.isClosed ? "CLOSED" : "OPEN"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </GroupBox>
    </div>
  );
}
