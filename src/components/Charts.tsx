/** Small, dependency-free charts. One measure per chart, brand ink colour, labels and values as text. */

export function StatTile({ label, value, hint, testId }: { label: string; value: string | number; hint?: string; testId?: string }) {
  return (
    <div className="card p-4">
      <div className="text-xs text-ink/60">{label}</div>
      <div className="font-serif text-3xl leading-tight" data-testid={testId} dir="ltr" style={{ textAlign: "start" }}>{value}</div>
      {hint && <div className="mt-0.5 text-[11px] text-ink/45">{hint}</div>}
    </div>
  );
}

export function ChartCard({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="card">
      <h3 className="font-serif text-xl">{title}</h3>
      {note && <p className="mb-2 text-xs text-ink/50">{note}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

type BarRow = { label: string; value: number; display?: string; sub?: string };

/** Horizontal bars, sorted by the caller. Each row shows its name and value, so it doubles as the table view. */
export function BarList({ rows, empty, max }: { rows: BarRow[]; empty: string; max?: number }) {
  const shown = rows.filter((r) => r.value > 0);
  if (!shown.length) return <p className="text-sm text-ink/50">{empty}</p>;
  const top = max ?? Math.max(...shown.map((r) => r.value));
  return (
    <ul className="space-y-2.5">
      {shown.map((r) => (
        <li key={r.label} className="group" title={`${r.label}: ${r.display ?? r.value}`}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate">{r.label}{r.sub && <span className="ms-1.5 text-xs text-ink/45">{r.sub}</span>}</span>
            <span className="shrink-0 font-medium tabular-nums" dir="ltr">{r.display ?? r.value}</span>
          </div>
          <div className="h-2 w-full">
            <div className="h-2 rounded-e-[4px] bg-ink transition-opacity group-hover:opacity-80" style={{ width: `${Math.max(2, (r.value / top) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Vertical columns over time with a hover tooltip on each column. */
export function ColumnChart({ points, empty }: { points: { label: string; value: number; tip: string }[]; empty: string }) {
  const top = Math.max(0, ...points.map((p) => p.value));
  if (!top) return <p className="text-sm text-ink/50">{empty}</p>;
  const step = Math.ceil(points.length / 6);
  return (
    <div>
      <div className="relative flex h-40 items-end gap-[2px] border-b border-ink/20" dir="ltr">
        <span className="absolute -top-1 start-0 text-[10px] text-ink/45">{top}</span>
        <div className="absolute inset-x-0 top-0 border-t border-dashed border-ink/10" />
        {points.map((p, i) => (
          <div key={i} className="group relative flex h-full flex-1 items-end justify-center">
            <div className="w-full max-w-7 rounded-t-[4px] bg-ink transition-opacity group-hover:opacity-80" style={{ height: p.value ? `${Math.max(3, (p.value / top) * 100)}%` : 0 }} />
            <div className="pointer-events-none absolute bottom-full z-10 mb-1 hidden whitespace-nowrap rounded-lg bg-ink px-2 py-1 text-[11px] text-cream shadow group-hover:block">{p.tip}</div>
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-[2px] text-[10px] text-ink/50" dir="ltr">
        {points.map((p, i) => <div key={i} className="flex-1 text-center">{i % step === 0 ? p.label : ""}</div>)}
      </div>
    </div>
  );
}
