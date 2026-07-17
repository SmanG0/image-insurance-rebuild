"use client";

interface ToolbarProps {
  onSearch?: () => void;
  onEdit?: () => void;
  onSave?: () => void;
  onCancel?: () => void;
  onDelete?: () => void;
  onFirst?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onLast?: () => void;
  onClose?: () => void;
  editing?: boolean;
  extra?: React.ReactNode;
}

const STROKE = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const ICONS = {
  search: (
    <svg viewBox="0 0 24 24" width="17" height="17" {...STROKE}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5 L21 21" />
    </svg>
  ),
  edit: (
    <svg viewBox="0 0 24 24" width="17" height="17" {...STROKE}>
      <path d="M4 20 L4.6 16.6 L15.8 5.4 a1.5 1.5 0 0 1 2.1 0 l0.5 0.5 a1.5 1.5 0 0 1 0 2.1 L7.4 19.2 Z" />
      <path d="M13.8 7.4 L16.6 10.2" />
    </svg>
  ),
  delete: (
    <svg viewBox="0 0 24 24" width="17" height="17" {...STROKE}>
      <path d="M5 7 h14" />
      <path d="M9.5 7 V5 a1 1 0 0 1 1-1 h3 a1 1 0 0 1 1 1 v2" />
      <path d="M6.5 7 L7.3 19 a1.5 1.5 0 0 0 1.5 1.4 h6.4 a1.5 1.5 0 0 0 1.5-1.4 L17.5 7" />
      <path d="M10.3 10.5 V17" />
      <path d="M13.7 10.5 V17" />
    </svg>
  ),
  save: (
    <svg viewBox="0 0 24 24" width="17" height="17" {...STROKE}>
      <path d="M5 4 h11.5 L20 7.5 V20 H5 Z" />
      <path d="M8 4 V9 h7 V4" />
      <path d="M8 20 v-6 h8 v6" />
    </svg>
  ),
  cancel: (
    <svg viewBox="0 0 24 24" width="17" height="17" {...STROKE}>
      <circle cx="12" cy="12" r="8.2" />
      <path d="M9.3 9.3 L14.7 14.7" />
      <path d="M14.7 9.3 L9.3 14.7" />
    </svg>
  ),
  first: (
    <svg viewBox="0 0 24 24" width="17" height="17" {...STROKE}>
      <path d="M6 5 V19" />
      <path d="M18 6 L11.5 12 L18 18" />
    </svg>
  ),
  prev: (
    <svg viewBox="0 0 24 24" width="17" height="17" {...STROKE}>
      <path d="M15 5 L8 12 L15 19" />
    </svg>
  ),
  next: (
    <svg viewBox="0 0 24 24" width="17" height="17" {...STROKE}>
      <path d="M9 5 L16 12 L9 19" />
    </svg>
  ),
  last: (
    <svg viewBox="0 0 24 24" width="17" height="17" {...STROKE}>
      <path d="M18 5 V19" />
      <path d="M6 6 L12.5 12 L6 18" />
    </svg>
  ),
  close: (
    <svg viewBox="0 0 24 24" width="17" height="17" {...STROKE}>
      <path d="M6 6 L18 18" />
      <path d="M18 6 L6 18" />
    </svg>
  ),
} as const;

function ToolbarBtn({
  label,
  icon,
  onClick,
  disabled,
}: {
  label: string;
  icon: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}) {
  if (!onClick) return null;
  return (
    <button className="retro-toolbar-btn" title={label} onClick={onClick} disabled={disabled}>
      {icon}
    </button>
  );
}

export function Toolbar({
  onSearch,
  onEdit,
  onSave,
  onCancel,
  onDelete,
  onFirst,
  onPrev,
  onNext,
  onLast,
  onClose,
  editing,
  extra,
}: ToolbarProps) {
  return (
    <div className="retro-toolbar">
      <ToolbarBtn label="List / Search" icon={ICONS.search} onClick={onSearch} />
      <ToolbarBtn label="Edit Record (Ctrl + E)" icon={ICONS.edit} onClick={onEdit} disabled={editing} />
      <ToolbarBtn label="Delete Record" icon={ICONS.delete} onClick={onDelete} disabled={editing} />
      <ToolbarBtn label="Save Current Record (Ctrl + S)" icon={ICONS.save} onClick={onSave} disabled={!editing} />
      <ToolbarBtn label="Cancel Changes (Ctrl + Z)" icon={ICONS.cancel} onClick={onCancel} disabled={!editing} />
      <div className="retro-toolbar-sep" />
      <ToolbarBtn label="Move to First Record (Ctrl + F)" icon={ICONS.first} onClick={onFirst} disabled={editing} />
      <ToolbarBtn label="Move to Previous Record (Ctrl + P)" icon={ICONS.prev} onClick={onPrev} disabled={editing} />
      <ToolbarBtn label="Move to Next Record (Ctrl + N)" icon={ICONS.next} onClick={onNext} disabled={editing} />
      <ToolbarBtn label="Move to Last Record (Ctrl + L)" icon={ICONS.last} onClick={onLast} disabled={editing} />
      {extra && (
        <>
          <div className="retro-toolbar-sep" />
          {extra}
        </>
      )}
      <div className="flex-1" />
      <ToolbarBtn label="Close" icon={ICONS.close} onClick={onClose} />
    </div>
  );
}
