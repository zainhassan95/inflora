import { t, type Lang } from "@/lib/i18n";

export type BloggerFull = {
  user_id: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  birth_date: string | null;
  age: number | null;
  gender: string | null;
  nationality: string | null;
  country: string | null;
  area: string | null;
  niches: string[];
  accepts_paid: boolean;
  accepts_gifts: boolean;
  avg_views: number | null;
  engagement_rate: number | null;
  portfolio_links: string[];
  blogger_socials: { platform: string; handle: string; url: string | null; followers: number }[];
  blogger_services: { service: string; price_kwd: number }[];
};

export function fmt(n: number | null | undefined) {
  if (n == null) return "—";
  return new Intl.NumberFormat("en", { notation: "compact" }).format(n);
}

export function age(d: string | null) {
  if (!d) return null;
  const b = new Date(d), n = new Date();
  let a = n.getFullYear() - b.getFullYear();
  if (n < new Date(n.getFullYear(), b.getMonth(), b.getDate())) a--;
  return a;
}

export function Avatar({ url, name, size = 56 }: { url: string | null; name: string; size?: number }) {
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt="" width={size} height={size} className="rounded-full object-cover" style={{ width: size, height: size }} />
  ) : (
    <div className="flex items-center justify-center rounded-full bg-[#e9e1d3] font-serif" style={{ width: size, height: size }}>
      {name.slice(0, 1).toUpperCase()}
    </div>
  );
}

export function totalFollowers(b: BloggerFull) {
  return b.blogger_socials.reduce((s, x) => s + (x.followers || 0), 0);
}

/** Full profile view, used by the blogger page, the admin review page and the business browse page. */
export function BloggerDetail({ b, lang }: { b: BloggerFull; lang: Lang }) {
  const a = b.age ?? age(b.birth_date);
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <Avatar url={b.avatar_url} name={b.display_name} size={80} />
        <div>
          <h2 className="font-serif text-2xl">{b.display_name}</h2>
          <p className="text-sm text-black/60">
            {[b.area, b.country].filter(Boolean).join("، ")}
            {a != null && ` · ${t(lang, "age")} ${a}`}
            {b.gender && ` · ${t(lang, b.gender)}`}
            {b.nationality && ` · ${b.nationality}`}
          </p>
          <div className="mt-2 flex flex-wrap gap-1">
            {b.niches.map((n) => <span key={n} className="chip">{t(lang, `n_${n}`)}</span>)}
          </div>
        </div>
      </div>
      {b.bio && <p className="text-sm text-black/80">{b.bio}</p>}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="card">
          <h3 className="mb-2 text-sm font-medium">{t(lang, "sec_socials")}</h3>
          <ul className="space-y-1 text-sm">
            {b.blogger_socials.map((s) => (
              <li key={s.platform} className="flex justify-between gap-2">
                <a className="underline" href={s.url || "#"} target="_blank" rel="noreferrer">{t(lang, `p_${s.platform}`)} @{s.handle}</a>
                <span dir="ltr">{fmt(s.followers)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h3 className="mb-2 text-sm font-medium">{t(lang, "sec_performance")}</h3>
          <p className="text-sm">{t(lang, "avgViews")}: <span dir="ltr">{fmt(b.avg_views)}</span></p>
          <p className="text-sm">{t(lang, "engagement")}: <span dir="ltr">{b.engagement_rate ?? "—"}</span></p>
          <ul className="mt-2 space-y-1 text-xs">
            {b.portfolio_links.map((l) => <li key={l}><a className="break-all underline" href={l} target="_blank" rel="noreferrer">{l}</a></li>)}
          </ul>
        </div>
        <div className="card">
          <h3 className="mb-2 text-sm font-medium">{t(lang, "sec_services")}</h3>
          <ul className="space-y-1 text-sm">
            {b.blogger_services.map((s) => (
              <li key={s.service} className="flex justify-between"><span>{t(lang, `s_${s.service}`)}</span><span dir="ltr">{Number(s.price_kwd).toFixed(3)} KD</span></li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap gap-1 text-xs">
            {b.accepts_paid && <span className="chip">{t(lang, "acceptsPaid")}</span>}
            {b.accepts_gifts && <span className="chip">{t(lang, "acceptsGifts")}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

export const BLOGGER_SELECT = "*, blogger_socials(platform, handle, url, followers), blogger_services(service, price_kwd)";
