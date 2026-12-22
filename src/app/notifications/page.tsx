import Link from "next/link";
import { requireMe } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import LiveRefresh from "@/components/LiveRefresh";

export default async function Notifications() {
  const { supabase, user } = await requireMe();
  const { t, lang } = await getT();
  const { data } = await supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(100);
  const unread = (data ?? []).filter((n) => !n.read_at).map((n) => n.id);
  if (unread.length) await supabase.from("notifications").update({ read_at: new Date().toISOString() }).in("id", unread);
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between"><h1 className="h1">{t("notifications")}</h1><LiveRefresh table="notifications" filter={`user_id=eq.${user.id}`} /></div>
      {!data?.length && <p className="text-sm text-ink/60">{t("noNotifications")}</p>}
      <ul className="space-y-2">
        {data?.map((n) => (
          <li key={n.id}>
            <Link href={n.data?.campaign_id ? `/campaigns/${n.data.campaign_id}` : "/dashboard"}
              className={`flex items-start gap-3 rounded-2xl border p-4 transition hover:border-ink/40 ${unread.includes(n.id) ? "border-ink/30 bg-white" : "border-ink/10 bg-white/60"}`}>
              {unread.includes(n.id) && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-ink" />}
              <span className="flex-1">
                <span className="block text-sm">{t(`nt_${n.type}`, n.data)}</span>
                <span className="text-xs text-ink/50" dir="ltr">{new Date(n.created_at).toLocaleString(lang === "ar" ? "ar-KW" : "en-GB", { dateStyle: "medium", timeStyle: "short" })}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
