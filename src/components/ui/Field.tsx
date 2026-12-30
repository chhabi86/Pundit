import type { InputHTMLAttributes, ReactNode } from "react";

export function Field({
  id,
  label,
  hint,
  error,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { id: string; label: string; hint?: string; error?: string }) {
  return (
    <div className="ds-field">
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined} {...props} />
      {hint ? <p className="ds-hint" id={`${id}-hint`}>{hint}</p> : null}
      {error ? <p className="ds-error" id={`${id}-error`} role="alert">{error}</p> : null}
    </div>
  );
}

export function FieldGroup({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className="ds-group">
      <legend>{legend}</legend>
      {children}
    </fieldset>
  );
}
