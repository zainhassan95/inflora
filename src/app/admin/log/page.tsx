import { requireAdmin } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import AdminTabs, { adminTabLabels } from "../AdminTabs";

/** Every change made from the admin pages: who, what and when. */
export default async function AdminLog() {
  const { supabase } = await requireAdmin();
  const { t, lang } = await getT();
  const { data } = await supabase.from("admin_log").select("*").order("created_at", { ascending: false }).limit(300);
  const ids = [...new Set((data ?? []).map((r) => r.admin_id).filter(Boolean))];
  const { data: admins } = ids.length ? await supabase.from("profiles").select("id, full_name, email").in("id", ids) : { data: [] };
  const who = Object.fromEntries((admins ?? []).map((a) => [a.id, a.full_name || a.email]));
  return (
    <div className="space-y-6">
      <h1 className="h1">{t("admin")}</h1>
      <AdminTabs active="log" labels={adminTabLabels(t)} />
      <div className="card overflow-x-auto p-0">
        <table className="w-full min-w-[700px] text-sm">
          <thead className="border-b border-ink/10 text-xs text-ink/55">
            <tr>{["log_when", "log_who", "log_action", "log_details"].map((k) => <th key={k} className="px-3 py-3 text-start font-normal">{t(k)}</th>)}</tr>
          </thead>
          <tbody>
            {data?.map((r) => (
              <tr key={r.id} className="border-b border-ink/5 align-top">
                <td className="whitespace-nowrap px-3 py-2 text-xs text-ink/60" dir="ltr">{new Date(r.created_at).toLocaleString(lang === "ar" ? "ar-KW" : "en-GB", { dateStyle: "medium", timeStyle: "short" })}</td>
                <td className="px-3 py-2">{who[r.admin_id] ?? "—"}</td>
                <td className="px-3 py-2">{t(`log_${r.action}`)}</td>
                <td className="max-w-md px-3 py-2 text-xs text-ink/60" dir="ltr">
                  {Object.entries(r.details ?? {}).filter(([, v]) => v !== null && v !== "").slice(0, 6).map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : v}`).join(" · ")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!data?.length && <p className="p-4 text-sm text-ink/60">{t("log_empty")}</p>}
      </div>
    </div>
  );
}
