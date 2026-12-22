import type { BloggerFull } from "./BloggerCard";

type L = Record<string, string>;

function compact(n: number) {
  return new Intl.NumberFormat("en", { notation: "compact" }).format(n);
}

/** Everything a business needs to judge an influencer at a glance. Works in server and client components. */
export default function InfluencerCard({ b, L, action, selected = false }: { b: BloggerFull; L: L; action?: React.ReactNode; selected?: boolean }) {
  const total = b.blogger_socials.reduce((s, x) => s + (x.followers || 0), 0);
  const facts = [b.age ? `${b.age} ${L.years}` : null, b.gender ? L[b.gender] : null, b.nationality].filter(Boolean);
  const place = [b.area, b.country].filter(Boolean).join("، ");
  const prices = [...b.blogger_services].sort((x, y) => x.price_kwd - y.price_kwd);
  return (
    <div className={`flex h-full flex-col overflow-hidden rounded-2xl border bg-white transition ${selected ? "border-ink ring-2 ring-ink/15" : "border-ink/10"}`} data-card={b.user_id}>
      <div className="flex gap-4 p-4">
        {b.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={b.avatar_url} alt="" className="h-20 w-20 shrink-0 rounded-2xl object-cover" />
        ) : (
          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-stone font-serif text-2xl">{b.display_name.slice(0, 1)}</span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate text-lg font-medium">{b.display_name}</div>
              {facts.length > 0 && <div className="text-xs text-ink/60">{facts.join(" · ")}</div>}
              {place && <div className="mt-0.5 flex items-center gap-1 text-xs text-ink/60">
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true"><path d="M12 21s-7-5.5-7-11a7 7 0 1 1 14 0c0 5.5-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>
                {place}
              </div>}
            </div>
            {action}
          </div>
          <div className="mt-2 font-serif text-2xl leading-none"><span dir="ltr">{compact(total)}</span> <span className="font-sans text-xs text-ink/50">{L.followers}</span></div>
        </div>
      </div>

      {b.niches.length > 0 && (
        <div className="flex flex-wrap gap-1 px-4">
          {b.niches.map((n) => <span key={n} className="rounded-full bg-stone/70 px-2.5 py-0.5 text-xs">{L[`n_${n}`] ?? n}</span>)}
        </div>
      )}

      <div className="mt-3 grid grid-cols-1 gap-3 border-t border-ink/10 p-4 text-xs sm:grid-cols-2">
        <ul className="space-y-1">
          {b.blogger_socials.map((s) => (
            <li key={s.platform} className="flex justify-between gap-2">
              <a href={s.url || "#"} target="_blank" rel="noreferrer" className="truncate hover:underline">{L[`p_${s.platform}`]} <span dir="ltr" className="text-ink/50">@{s.handle}</span></a>
              <span dir="ltr" className="font-medium">{s.followers ? compact(s.followers) : "—"}</span>
            </li>
          ))}
          {(b.avg_views || b.engagement_rate) && (
            <li className="pt-1 text-ink/55">
              {b.avg_views ? <>{L.avgViews} <span dir="ltr">{compact(b.avg_views)}</span></> : null}
              {b.avg_views && b.engagement_rate ? " · " : null}
              {b.engagement_rate ? <>{L.engagement} <span dir="ltr">{b.engagement_rate}%</span></> : null}
            </li>
          )}
        </ul>
        <ul className="space-y-1">
          {prices.length ? prices.map((s) => (
            <li key={s.service} className="flex justify-between gap-2"><span>{L[`s_${s.service}`]}</span><span dir="ltr" className="font-medium">{Number(s.price_kwd).toFixed(3)} KD</span></li>
          )) : <li className="text-ink/45">{L.noPrices}</li>}
        </ul>
      </div>

      <div className="mt-auto flex flex-wrap gap-1 px-4 pb-4 text-[11px]">
        {b.accepts_paid && <span className="rounded-full border border-ink/15 px-2 py-0.5">{L.acceptsPaidShort}</span>}
        {b.accepts_gifts && <span className="rounded-full border border-ink/15 px-2 py-0.5">{L.acceptsGiftsShort}</span>}
      </div>
    </div>
  );
}

/** The labels InfluencerCard needs, built on the server. */
export function influencerLabels(t: (k: string) => string, niches: readonly string[], platforms: readonly string[], services: readonly string[]): L {
  const keys = ["followers", "female", "male", "avgViews", "engagement", "years", "noPrices", "acceptsPaidShort", "acceptsGiftsShort",
    ...niches.map((n) => `n_${n}`), ...platforms.map((p) => `p_${p}`), ...services.map((s) => `s_${s}`)];
  return Object.fromEntries(keys.map((k) => [k, t(k)]));
}
