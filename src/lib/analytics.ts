/** Helpers shared by the admin and business analytics pages. */

/** Last `n` weeks (weeks start on Sunday, as in Kuwait), oldest first. */
export function weekBuckets(n: number, now = new Date()) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - start.getDay());
  const weeks: Date[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(start);
    d.setDate(d.getDate() - i * 7);
    weeks.push(d);
  }
  return weeks;
}

export function countByWeek(dates: string[], weeks: Date[]) {
  const counts = weeks.map(() => 0);
  for (const s of dates) {
    const t = new Date(s).getTime();
    for (let i = weeks.length - 1; i >= 0; i--) {
      if (t >= weeks[i].getTime()) { if (i < weeks.length - 1 || t < weeks[i].getTime() + 7 * 864e5) counts[i]++; break; }
    }
  }
  return counts;
}

export function tally<T>(items: T[], key: (x: T) => string | string[] | null | undefined) {
  const m = new Map<string, number>();
  for (const it of items) {
    const k = key(it);
    for (const v of Array.isArray(k) ? k : k ? [k] : []) m.set(v, (m.get(v) ?? 0) + 1);
  }
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

export function compact(n: number) {
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function pct(part: number, whole: number) {
  return whole ? `${Math.round((part / whole) * 100)}%` : "—";
}

/** Average hours between two timestamps, shown as "5h" or "2.3d". */
export function avgResponse(pairs: { from: string; to: string | null }[]) {
  const ms = pairs.filter((p) => p.to).map((p) => new Date(p.to!).getTime() - new Date(p.from).getTime()).filter((x) => x >= 0);
  if (!ms.length) return "—";
  const h = ms.reduce((a, b) => a + b, 0) / ms.length / 36e5;
  return h < 1 ? `${Math.max(1, Math.round(h * 60))}m` : h < 48 ? `${h.toFixed(h < 10 ? 1 : 0)}h` : `${(h / 24).toFixed(1)}d`;
}

export function ageGroup(age: number | null) {
  if (!age) return null;
  if (age < 18) return "13–17";
  if (age < 25) return "18–24";
  if (age < 35) return "25–34";
  if (age < 45) return "35–44";
  return "45+";
}

export function weekLabel(d: Date, lang: string) {
  return d.toLocaleDateString(lang === "ar" ? "ar-KW" : "en-GB", { day: "numeric", month: "short" });
}
