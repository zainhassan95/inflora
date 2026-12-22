import { requireAdmin } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { ANNOUNCE_KEYS, CONTACT_KEYS, getSettings, SOCIAL_KEYS } from "@/lib/settings";
import SubmitButton from "@/components/SubmitButton";
import AdminTabs, { adminTabLabels } from "../AdminTabs";
import AdminNotice from "../AdminNotice";
import { saveSettings } from "../edit-actions";

export default async function AdminSettings({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireAdmin();
  const { t } = await getT();
  const sp = await searchParams;
  const s = await getSettings();
  const field = (k: string, ph = "", ltr = true) => (
    <div key={k}><label className="label">{t(`set_${k}`)}</label><input name={k} defaultValue={s[k] ?? ""} placeholder={ph} className="input" dir={ltr ? "ltr" : undefined} /></div>
  );
  return (
    <div className="space-y-6">
      <h1 className="h1">{t("admin")}</h1>
      <AdminTabs active="settings" labels={adminTabLabels(t)} />
      <AdminNotice saved={sp.saved} error={sp.error} savedText={t("adm_saved")} />
      <form action={saveSettings} className="space-y-6">
        <section className="card space-y-4">
          <div><h2 className="h2 mb-0">{t("set_social")}</h2><p className="text-sm text-ink/60">{t("set_socialHint")}</p></div>
          <div className="grid gap-4 md:grid-cols-2">{SOCIAL_KEYS.map((k) => field(k, "@inflora"))}</div>
        </section>
        <section className="card space-y-4">
          <div><h2 className="h2 mb-0">{t("set_contact")}</h2><p className="text-sm text-ink/60">{t("set_contactHint")}</p></div>
          <div className="grid gap-4 md:grid-cols-3">{CONTACT_KEYS.map((k) => field(k, k === "contact_email" ? "hello@inflora.com" : "+965"))}</div>
        </section>
        <section className="card space-y-4">
          <div><h2 className="h2 mb-0">{t("set_announce")}</h2><p className="text-sm text-ink/60">{t("set_announceHint")}</p></div>
          <div className="grid gap-4 md:grid-cols-2">
            {field(ANNOUNCE_KEYS[0], "", false)}
            {field(ANNOUNCE_KEYS[1], "", false)}
            {field(ANNOUNCE_KEYS[2], "/signup")}
          </div>
        </section>
        <SubmitButton data-testid="save-settings">{t("save")}</SubmitButton>
      </form>
    </div>
  );
}
