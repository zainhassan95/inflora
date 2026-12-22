import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireMe } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { BLOGGER_SELECT, BloggerDetail, type BloggerFull } from "@/components/BloggerCard";

export default async function BloggerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, profile } = await requireMe();
  if (profile.status !== "approved" || profile.role === "blogger") redirect("/dashboard");
  const { t, lang } = await getT();
  const { data } = await supabase.from("blogger_profiles").select(BLOGGER_SELECT).eq("user_id", id).maybeSingle();
  if (!data) notFound();
  return (
    <div className="space-y-6">
      <Link href="/bloggers" className="btn-ghost">← {t("back")}</Link>
      <BloggerDetail b={data as BloggerFull} lang={lang} />
    </div>
  );
}
