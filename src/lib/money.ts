export function optionalNumber(value: unknown): number | null {
  if (value === "" || value === null || value === undefined) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export function commissionAmount(fee: number | null, percent: number | null): number | null {
  if (fee === null || percent === null) return null;
  return Math.round(fee * percent) / 100;
}
