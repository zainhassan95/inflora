import Link from "next/link";
import { isAdmin, requireMe } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import LiveRefresh from "@/components/LiveRefresh";
import { StatusBadge } from "@/components/StatusBanner";
import ReviewButtons from "@/app/admin/(portal)/ReviewButtons";
import type { Profile } from "@/lib/auth";

export default async function Notifications() {
  const { supabase, user, profile } = await requireMe();
  const { t, lang } = await getT();
  const { data } = await supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(100);
  const unread = (data ?? []).filter((n) => !n.read_at).map((n) => n.id);
  if (unread.length) await supabase.from("notifications").update({ read_at: new Date().toISOString() }).in("id", unread);

  // For admins: the current status of each new account, so it can be approved right here.
  const accountIds = isAdmin(profile) ? [...new Set((data ?? []).filter((n) => n.type === "new_account").map((n) => n.data?.user_id).filter(Boolean))] : [];
  const { data: accounts } = accountIds.length ? await supabase.from("profiles").select("id, status").in("id", accountIds) : { data: [] };
  const statusOf = Object.fromEntries((accounts ?? []).map((a) => [a.id, a.status as Profile["status"]]));

  const hrefOf = (n: { type: string; data: Record<string, string> | null }) =>
    n.type === "new_account" || n.type === "profile_updated" ? `/admin/users/${n.data?.user_id}` : n.type === "support_message" ? `/admin/messages?t=${n.data?.thread_id}` : n.type === "support_reply" ? "/dashboard?chat=open" : n.type === "campaign_review" ? `/admin/campaigns/${n.data?.campaign_id}` : n.data?.campaign_id ? `/campaigns/${n.data.campaign_id}` : "/dashboard";
  const textOf = (n: { type: string; data: Record<string, string> | null }) =>
    t(`nt_${n.type}`, { ...(n.data ?? {}), role: n.data?.role ? t(n.data.role) : "", fields: String(n.data?.fields ?? "").split(",").filter(Boolean).map((k: string) => t(`pf_${k}`)).join(lang === "ar" ? "، " : ", ") });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between"><h1 className="h1">{t("notifications")}</h1><LiveRefresh table="notifications" filter={`user_id=eq.${user.id}`} /></div>
      {!data?.length && <p className="text-sm text-ink/60">{t("noNotifications")}</p>}
      <ul className="space-y-2">
        {data?.map((n) => {
          const isNew = unread.includes(n.id);
          const when = new Date(n.created_at).toLocaleString(lang === "ar" ? "ar-KW" : "en-GB", { dateStyle: "medium", timeStyle: "short" });
          const accountStatus = n.type === "new_account" ? statusOf[n.data?.user_id] : undefined;
          return (
            <li key={n.id} className={`rounded-2xl border bg-white p-4 ${isNew ? "border-ink/30" : "border-ink/10"}`} data-testid={`note-${n.type}`}>
              <Link href={hrefOf(n)} className="flex items-start gap-3 hover:opacity-80">
                {isNew && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-ink" />}
                <span className="flex-1">
                  <span className="block text-sm">{textOf(n)}</span>
                  <span className="text-xs text-ink/50" dir="ltr">{when}</span>
                </span>
                {accountStatus && accountStatus !== "pending" && <StatusBadge status={accountStatus} lang={lang} />}
              </Link>
              {accountStatus === "pending" && (
                <div className="mt-3 border-t border-ink/10 pt-3"><ReviewButtons id={n.data.user_id} status="pending" lang={lang} /></div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
