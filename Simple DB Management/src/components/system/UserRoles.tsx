"use client";

import { useState } from "react";
import { useDb } from "@/lib/store/useDb";
import { GroupBox, RetroCheckbox, RetroSelect } from "@/components/controls/Retro";

const MODULES = ["Masters", "Underwriting", "Certificates", "Claims", "Accounts", "Reconciliation", "Reports", "System"];

/** User Roles — role list, the confirmed TBLUSERROLE grant flags, and a
 * per-module CRUD permission matrix. v2: roles + role_permissions. */
export function UserRoles() {
  const roles = useDb((s) => s.roles);
  const rolePermissions = useDb((s) => s.rolePermissions);
  const toggle = useDb((s) => s.toggleRolePermission);

  const [roleId, setRoleId] = useState<number>(roles[0]?.id ?? 0);
  const role = roles.find((r) => r.id === roleId);

  const perm = (moduleKey: string) =>
    rolePermissions.find((p) => p.roleId === roleId && p.moduleKey === moduleKey) ?? {
      roleId,
      moduleKey,
      canAdd: false,
      canEdit: false,
      canDelete: false,
      canView: false,
    };

  return (
    <div className="flex flex-col h-full overflow-auto p-3 gap-3">
      <div className="flex items-center gap-2">
        <span className="field-label font-bold">Role:</span>
        <RetroSelect value={roleId} onChange={(e) => setRoleId(Number(e.target.value))}>
          {roles.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </RetroSelect>
        {role?.description && <span className="text-[11.5px]" style={{ color: "var(--ink-600)" }}>{role.description}</span>}
      </div>

      {role && (
        <GroupBox legend="Commission & Statutory Rate Rights">
          <div className="grid grid-cols-2 gap-x-6 gap-y-1">
            <RoleFlag label="Show Broker Commission" checked={role.showBrokerCommission} />
            <RoleFlag label="Show Binder Commission" checked={role.showBinderCommission} />
            <RoleFlag label="Change Broker Commission" checked={role.changeBrokerCommission} />
            <RoleFlag label="Change Binder Commission" checked={role.changeBinderCommission} />
            <RoleFlag label="Change Stamp Duty" checked={role.changeStampDuty} />
            <RoleFlag label="Change Policy Charge" checked={role.changePolicyCharge} />
            <RoleFlag label="Change PCF" checked={role.changePCF} />
            <RoleFlag label="Change Agency Commission" checked={role.changeAgencyCommission} />
          </div>
          <div className="mt-1 text-[10.5px]" style={{ color: "var(--ink-400)" }}>
            These flags mirror the legacy TBLUSERROLE grant set (read-only here).
          </div>
        </GroupBox>
      )}

      <GroupBox legend="Module Permissions (CRUD)">
        <table className="retro-grid">
          <thead>
            <tr>
              <th>Module</th>
              <th style={{ width: 70, textAlign: "center" }}>Add</th>
              <th style={{ width: 70, textAlign: "center" }}>Edit</th>
              <th style={{ width: 70, textAlign: "center" }}>Delete</th>
              <th style={{ width: 70, textAlign: "center" }}>View</th>
            </tr>
          </thead>
          <tbody>
            {MODULES.map((m) => {
              const p = perm(m);
              return (
                <tr key={m}>
                  <td>{m}</td>
                  {(["canAdd", "canEdit", "canDelete", "canView"] as const).map((field) => (
                    <td key={field} style={{ textAlign: "center" }}>
                      <input type="checkbox" checked={p[field]} onChange={() => toggle(roleId, m, field)} />
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </GroupBox>
    </div>
  );
}

function RoleFlag({ label, checked }: { label: string; checked: boolean }) {
  return <RetroCheckbox label={label} checked={checked} readOnly />;
}
