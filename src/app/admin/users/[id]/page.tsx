import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin, type Profile } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { StatusBadge } from "@/components/StatusBanner";
import { Avatar, BLOGGER_SELECT, BloggerDetail, type BloggerFull } from "@/components/BloggerCard";
import ReviewButtons from "../../ReviewButtons";

export default async function AdminUser({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { t, lang } = await getT();
  const { data } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
  const p = data as Profile | null;
  if (!p) notFound();

  let body: React.ReactNode = null;
  if (p.role === "blogger") {
    const { data: b } = await supabase.from("blogger_profiles").select(BLOGGER_SELECT).eq("user_id", id).maybeSingle();
    body = b ? <BloggerDetail b={b as BloggerFull} lang={lang} /> : <p className="text-sm text-black/60">{t("st_incomplete")}</p>;
  } else {
    const { data: brands } = await supabase.from("brands").select("*").eq("owner_id", id);
    body = (
      <div className="grid gap-3 md:grid-cols-2">
        {brands?.map((b) => (
          <div key={b.id} className="card flex gap-3">
            <Avatar url={b.logo_url} name={b.name} size={56} />
            <div className="space-y-0.5 text-sm">
              <div className="font-medium">{b.name}</div>
              <div>{b.business_type}</div>
              {b.instagram && <a className="underline" href={`https://instagram.com/${b.instagram}`} target="_blank" rel="noreferrer">@{b.instagram}</a>}
              {b.website && <div><a className="underline" href={b.website} target="_blank" rel="noreferrer">{b.website}</a></div>}
              <div className="text-black/60">{[b.address, b.branches, b.phone].filter(Boolean).join(" · ")}</div>
            </div>
          </div>
        ))}
        {!brands?.length && <p className="text-sm text-black/60">{t("noBrands")}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link href="/admin" className="btn-ghost">← {t("back")}</Link>
      <div className="card flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2"><h1 className="font-serif text-2xl">{p.full_name}</h1><StatusBadge status={p.status} lang={lang} /></div>
          <div className="text-sm text-black/60">{t(p.role)} · <span dir="ltr">{p.email}</span> · <span dir="ltr">{p.phone}</span></div>
          {p.review_note && <div className="mt-1 text-sm">{t("adminNote")}: {p.review_note}</div>}
        </div>
        {p.status !== "incomplete" && <ReviewButtons id={p.id} status={p.status} lang={lang} />}
      </div>
      {body}
    </div>
  );
}
