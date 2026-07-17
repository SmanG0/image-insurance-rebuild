"use client";

import { useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from "react";

export function RetroButton({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={`retro-btn ${className}`} {...props} />;
}

export function RetroInput({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`retro-input ${className}`} {...props} />;
}

export function RetroSelect({
  className = "",
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={`retro-select ${className}`} {...props}>
      {children}
    </select>
  );
}

export function RetroCheckbox({
  label,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <label className="inline-flex items-center gap-1 field-label">
      <input type="checkbox" {...props} />
      {label}
    </label>
  );
}

export function Field({
  label,
  width,
  children,
}: {
  label: string;
  width?: number;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2 mb-1">
      <span className="field-label text-right" style={{ width: width ?? 130, flexShrink: 0 }}>
        {label}
      </span>
      <div className="flex-1">{children}</div>
    </div>
  );
}

export function GroupBox({
  legend,
  children,
  className = "",
}: {
  legend?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <fieldset className={`retro-groupbox ${className}`}>
      {legend && (
        <legend className="px-1 text-xs" style={{ background: "var(--panel-face)" }}>
          {legend}
        </legend>
      )}
      {children}
    </fieldset>
  );
}

export function Tabs({
  tabs,
  active,
  onChange,
}: {
  tabs: string[];
  active: string;
  onChange: (tab: string) => void;
}) {
  return (
    <div className="flex" style={{ borderBottom: "1px solid var(--panel-dark-shadow)" }}>
      {tabs.map((tab) => (
        <div
          key={tab}
          className={`retro-tab ${tab === active ? "active" : ""}`}
          onClick={() => onChange(tab)}
        >
          {tab}
        </div>
      ))}
    </div>
  );
}

/** Vertical step list — replaces the horizontal top-mounted `Tabs` inside
 * transactional flow screens (Debit Note, Claim Registration) so a section's
 * steps read top-to-bottom like a clear guided flow, not a strip of tabs.
 * Toggleable: collapses to a slim numbered-badge rail to save width. */
export function SideTabs({
  tabs,
  active,
  onChange,
  collapsed,
  onToggleCollapse,
}: {
  tabs: string[];
  active: string;
  onChange: (tab: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}) {
  return (
    <div
      className="flex flex-col flex-shrink-0"
      style={{ width: collapsed ? 34 : 172, borderRight: "1px solid var(--paper-200)", transition: "width 140ms ease" }}
    >
      <button
        onClick={onToggleCollapse}
        className="flex items-center justify-center flex-shrink-0"
        style={{ height: 22, color: "var(--ink-400)" }}
        title={collapsed ? "Show step labels" : "Collapse steps"}
      >
        <svg
          width="11"
          height="11"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ transform: collapsed ? "rotate(180deg)" : undefined, transition: "transform 140ms ease" }}
        >
          <path d="M15 6 L9 12 L15 18" />
        </svg>
      </button>
      {tabs.map((tab, i) => {
        const isActive = tab === active;
        return (
          <div
            key={tab}
            onClick={() => onChange(tab)}
            title={collapsed ? tab : undefined}
            className="flex items-center gap-2 cursor-pointer"
            style={{
              padding: collapsed ? "7px 0" : "10px 12px",
              justifyContent: collapsed ? "center" : "flex-start",
              color: isActive ? "var(--ink-900)" : "var(--ink-600)",
              fontWeight: isActive ? 600 : 400,
              fontSize: 12.5,
              background: isActive ? "var(--brass-100)" : "transparent",
              borderLeft: isActive ? "3px solid var(--brass-500)" : "3px solid transparent",
              transition: "background 100ms ease",
            }}
          >
            <span
              className="flex items-center justify-center flex-shrink-0"
              style={{
                width: 18,
                height: 18,
                borderRadius: 999,
                fontSize: 10,
                fontWeight: 700,
                background: isActive ? "var(--brass-500)" : "var(--paper-200)",
                color: isActive ? "#fff" : "var(--ink-600)",
              }}
            >
              {i + 1}
            </span>
            {!collapsed && <span className="truncate">{tab}</span>}
          </div>
        );
      })}
    </div>
  );
}

/** Pairs SideTabs with its content pane in one bordered, resizable-safe
 * flex row — the drop-in replacement for `<Tabs/>` + a content `<div>`. */
export function TabbedPane({
  tabs,
  active,
  onChange,
  children,
  minHeight = 160,
}: {
  tabs: string[];
  active: string;
  onChange: (tab: string) => void;
  children: ReactNode;
  minHeight?: number;
}) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="flex bevel-in min-w-0" style={{ minHeight }}>
      <SideTabs tabs={tabs} active={active} onChange={onChange} collapsed={collapsed} onToggleCollapse={() => setCollapsed((c) => !c)} />
      <div className="flex-1 p-3 overflow-auto min-w-0">{children}</div>
    </div>
  );
}

export type BusinessLineKey = "Motor" | "Marine" | "Medical" | "Miscellaneous";

function lineClass(line?: BusinessLineKey) {
  return line ? `line-${line.toLowerCase()}` : "";
}

export function FormCaption({ children, line }: { children: ReactNode; line?: BusinessLineKey }) {
  return <div className={`form-caption ${lineClass(line)}`}>{children}</div>;
}

export function LineTag({ line }: { line: BusinessLineKey }) {
  return (
    <span className={`line-tag ${lineClass(line)}`}>
      <span className="line-dot" />
      {line}
    </span>
  );
}

/** Consistent "nothing here yet" state — replaces bare lines of text
 * floating in an otherwise empty page, which reads as broken rather than
 * intentional. Used wherever a screen has no matching data to show. */
export function EmptyState({
  title,
  message,
  action,
}: {
  title: string;
  message?: string;
  action?: ReactNode;
}) {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center p-8">
      <div className="mb-3" style={{ color: "var(--paper-200)" }}>
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M3 9 H21 M8 4 V9" />
          <path d="M8 14 L11 17 L16 12" />
        </svg>
      </div>
      <div className="font-display font-semibold text-[15px] mb-1" style={{ color: "var(--ink-900)" }}>
        {title}
      </div>
      {message && (
        <div className="text-sm max-w-sm" style={{ color: "var(--ink-600)" }}>
          {message}
        </div>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function formatMoney(n: number | undefined | null): string {
  if (n === undefined || n === null || Number.isNaN(n)) return "0.00";
  return n.toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
