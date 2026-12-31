"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

/** A labelled field of the Grow forms. */
export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the control is the child passed in
    <label className="ms-field" style={{ display: "block", marginTop: 14 }}>
      <span style={{ display: "block", marginBottom: 6 }}>{label}</span>
      {children}
      {hint ? (
        <span style={{ display: "block", marginTop: 6, fontSize: 12, color: "var(--ms-muted)" }}>
          {hint}
        </span>
      ) : null}
    </label>
  );
}

export function Check({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 14, fontSize: 14 }}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

/** A value to copy, with its button. */
export function CopyLine({ value, label }: { value: string; label: string }) {
  const t = useTranslations("grow");
  const [copied, setCopied] = useState(false);
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 8 }}>
      <code
        style={{
          flex: "1 1 auto",
          minWidth: 0,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          fontSize: 12,
          padding: "8px 10px",
          borderRadius: 6,
          background: "var(--ms-surface-2, rgba(127,127,127,.12))",
        }}
        title={value}
      >
        {value}
      </code>
      <button
        type="button"
        className="ms-btn ms-btn-secondary ms-btn-sm"
        onClick={async () => {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
      >
        {copied ? t("copied") : label}
      </button>
    </div>
  );
}

export function ErrorLine({ error }: { error: { message: string } | null }) {
  if (!error) return null;
  return (
    <p role="alert" style={{ color: "var(--ms-danger, #d92d20)", fontSize: 13, marginTop: 12 }}>
      {error.message}
    </p>
  );
}

export const muted = { color: "var(--ms-muted)", fontSize: 13 } as const;
