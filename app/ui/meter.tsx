/** A thin, labelled line for a 0 to 100 value, or any max. Decorative bars never carry meaning alone. */
export function Meter({ value, max = 100, label, tone = "ink" }: { value: number; max?: number; label: string; tone?: "ink" | "urgent" }) {
  const width = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="meter" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(value, max)} data-tone={tone}>
      <span style={{ width: `${width}%` }} />
    </div>
  );
}
