"use client";

import { useEffect, useRef, useState } from "react";

export function CheckboxGroup({
  legend,
  name,
  options,
  otherName,
  otherPlaceholder,
  selectAllLabel,
  defaultSelected = [],
  defaultOther = "",
}: {
  legend: string;
  name: string;
  options: { key: string; label: string }[];
  otherName: string;
  otherPlaceholder: string;
  selectAllLabel: string;
  defaultSelected?: string[];
  defaultOther?: string;
}) {
  const keys = options.map((option) => option.key);
  const [selected, setSelected] = useState<string[]>(defaultSelected);
  const selectAllRef = useRef<HTMLInputElement>(null);
  const allSelected = keys.length > 0 && selected.length === keys.length;
  const someSelected = selected.length > 0 && !allSelected;

  useEffect(() => {
    if (selectAllRef.current) selectAllRef.current.indeterminate = someSelected;
  }, [someSelected]);

  return (
    <fieldset className="grid gap-2">
      <legend className="font-semibold">{legend}</legend>
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input
          ref={selectAllRef}
          type="checkbox"
          checked={allSelected}
          onChange={(event) => setSelected(event.target.checked ? keys : [])}
        />
        {selectAllLabel}
      </label>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label key={option.key} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name={name}
              value={option.key}
              checked={selected.includes(option.key)}
              onChange={(event) => {
                setSelected((current) =>
                  event.target.checked ? [...current, option.key] : current.filter((key) => key !== option.key),
                );
              }}
            />
            {option.label}
          </label>
        ))}
      </div>
      <input name={otherName} maxLength={160} placeholder={otherPlaceholder} defaultValue={defaultOther} />
    </fieldset>
  );
}
