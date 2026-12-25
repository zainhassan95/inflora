import { headers } from "next/headers";
import { requireSuper } from "@/lib/auth";
import { getLang } from "@/lib/i18n";
import { portalText } from "@/lib/portal-text";
import SubmitButton from "@/components/SubmitButton";
import AdminNotice from "../AdminNotice";
import { addStaff, removeStaff, resendInvite, setStaffLevel } from "../portal-actions";

export default async function StaffPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string; added?: string; resent?: string }> }) {
  const { supabase, user } = await requireSuper();
  const lang = await getLang();
  const p = portalText(lang);
  const sp = await searchParams;
  const { data } = await supabase.from("profiles").select("id, full_name, email, phone, role, staff_level, created_at")
    .or("is_admin.eq.true,role.eq.admin").order("created_at");
  const host = (await headers()).get("host");
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h1 className="h1 mb-1">{p("staffTitle")}</h1><p className="max-w-3xl text-sm text-ink/60">{p("staffSub")}</p></div><a href="#add-admin" className="btn shrink-0" data-testid="jump-add-admin">+ {p("addStaff")}</a></div>
      <AdminNotice saved={sp.saved || sp.added || sp.resent} error={sp.error} savedText={sp.added ? p("staffAdded") : sp.resent ? p("inviteResent") : p("savedMsg")} />

      <section className="card overflow-x-auto p-0">
        <table className="w-full text-sm" data-testid="staff-table">
          <thead className="bg-stone/60 text-xs text-ink/60"><tr>{[p("name"), p("email"), p("level"), p("joined"), p("actions")].map((h) => <th key={h} className="px-4 py-3 text-start font-normal">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-ink/10">
            {(data ?? []).map((s) => (
              <tr key={s.id} data-staff={s.email}>
                <td className="px-4 py-3 font-medium">{s.full_name || "—"} {s.id === user.id && <span className="ms-1 rounded-full bg-stone px-2 py-0.5 text-[11px]">{p("you")}</span>}</td>
                <td className="px-4 py-3" dir="ltr">{s.email}</td>
                <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs ${s.staff_level === "super" ? "bg-ink text-cream" : "bg-stone"}`}>{s.staff_level === "super" ? p("super") : p("staffLevel")}</span></td>
                <td className="px-4 py-3 text-ink/60" dir="ltr">{new Date(s.created_at).toLocaleDateString("en-GB")}</td>
                <td className="px-4 py-3">
                  {s.id !== user.id && (
                    <div className="flex flex-wrap gap-2">
                      <form action={setStaffLevel.bind(null, s.id, s.staff_level === "super" ? "staff" : "super")}>
                        <SubmitButton className="btn-outline px-3 py-1 text-xs">{s.staff_level === "super" ? p("makeStaff") : p("makeSuper")}</SubmitButton>
                      </form>
                      <form action={resendInvite.bind(null, s.id)}><button className="text-xs text-ink/60 underline" data-testid={`resend-${s.email}`}>{p("resendInvite")}</button></form>
                      <form action={removeStaff.bind(null, s.id)}>
                        <SubmitButton className="btn-outline border-red-200 px-3 py-1 text-xs text-red-700" data-testid="remove-staff">{p("remove")}</SubmitButton>
                      </form>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <form action={addStaff} id="add-admin" className="card scroll-mt-24 space-y-4">
        <h2 className="h2 mb-0">{p("addStaff")}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className="label">{p("fullName")} *</label><input name="full_name" className="input" required /></div>
          <div><label className="label">{p("phone")}</label><input name="phone" dir="ltr" className="input" placeholder="+965" /></div>
          <div><label className="label">{p("email")} *</label><input name="email" type="email" dir="ltr" className="input" required autoComplete="off" /></div>
          <div><label className="label">{p("level")}</label>
            <select name="level" className="input"><option value="staff">{p("staffLevel")}</option><option value="super">{p("super")}</option></select></div>
        </div>
        <p className="rounded-xl bg-stone/60 px-3 py-2 text-xs text-ink/70">✉️ {p("inviteHint")} <span dir="ltr" className="font-medium">{host}/admin/login</span></p>
        <SubmitButton data-testid="add-staff">{p("addStaff")}</SubmitButton>
      </form>
    </div>
  );
}
