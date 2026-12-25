import { requireSuper } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { portalText } from "@/lib/portal-text";
import { getSettings, PIXEL_KEYS, SOCIAL_KEYS, TOKEN_KEYS } from "@/lib/settings";
import SocialIcon from "@/components/SocialIcon";
import SubmitButton from "@/components/SubmitButton";
import AdminNotice from "../AdminNotice";
import { saveTracking } from "../portal-actions";
import TestEvent from "./TestEvent";

const PIXEL_INFO: Record<string, { label: string; ph: string; where: string }> = {
  pixel_meta: { label: "Meta (Facebook & Instagram) Pixel ID", ph: "123456789012345", where: "Meta Events Manager → Data sources" },
  pixel_tiktok: { label: "TikTok Pixel ID", ph: "C1A2B3C4D5E6F7G8H9", where: "TikTok Ads Manager → Assets → Events" },
  pixel_snapchat: { label: "Snapchat Pixel ID", ph: "a1b2c3d4-…", where: "Snapchat Ads Manager → Events Manager" },
  ga4_id: { label: "Google Analytics 4 (Measurement ID)", ph: "G-XXXXXXXXXX", where: "Google Analytics → Admin → Data streams" },
  gads_id: { label: "Google Ads (Conversion ID)", ph: "AW-123456789", where: "Google Ads → Goals → Conversions → Tag setup" },
  gtm_id: { label: "Google Tag Manager (Container ID)", ph: "GTM-XXXXXXX", where: "Google Tag Manager → Workspace" },
};
const TOKEN_INFO: Record<string, { label: string; where: string }> = {
  token_meta_capi: { label: "Meta Conversions API access token", where: "Events Manager → your pixel → Settings → Conversions API → Generate access token" },
  token_tiktok_events: { label: "TikTok Events API access token", where: "TikTok Events Manager → your pixel → Settings → Events API → Generate access token" },
  token_snapchat_capi: { label: "Snapchat Conversions API token", where: "Snapchat Events Manager → your pixel → Conversions API → Generate token" },
  ga4_api_secret: { label: "Google Analytics Measurement Protocol API secret", where: "GA4 → Admin → Data streams → your stream → Measurement Protocol API secrets" },
};

export default async function TrackingPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { supabase } = await requireSuper();
  const { t, lang } = await getT();
  const p = portalText(lang);
  const sp = await searchParams;
  const s = await getSettings();
  const { data: sec } = await supabase.from("secret_settings").select("key, value");
  const tokens = Object.fromEntries((sec ?? []).map((r) => [r.key, r.value as string]));
  const testT = { testCode: p("testCode"), sendTest: p("sendTest"), testNone: p("testNone"), ok: p("ok"), failed: p("failed") };

  return (
    <div className="space-y-6">
      <div><h1 className="h1 mb-1">{p("trTitle")}</h1><p className="max-w-3xl text-sm text-ink/60">{p("trSub")}</p></div>
      <AdminNotice saved={sp.saved} error={sp.error} savedText={p("savedMsg")} />
      <form action={saveTracking} className="space-y-6">
        <section className="card space-y-4">
          <div><h2 className="h2 mb-0">{p("socialTitle")}</h2><p className="text-sm text-ink/60">{p("socialSub")}</p></div>
          <div className="grid gap-4 md:grid-cols-2">
            {SOCIAL_KEYS.map((k) => (
              <div key={k}>
                <label className="label flex items-center gap-1.5"><SocialIcon name={k} />{t(`set_${k}`)}</label>
                <input name={k} defaultValue={s[k] ?? ""} dir="ltr" className="input" placeholder="@inflora" />
              </div>
            ))}
          </div>
        </section>

        <section className="card space-y-4">
          <div><h2 className="h2 mb-0">{p("pixelsTitle")}</h2><p className="text-sm text-ink/60">{p("pixelsSub")}</p></div>
          <div className="grid gap-4 md:grid-cols-2">
            {PIXEL_KEYS.map((k) => (
              <div key={k}>
                <label className="label">{PIXEL_INFO[k].label}</label>
                <input name={k} defaultValue={s[k] ?? ""} dir="ltr" className="input" placeholder={PIXEL_INFO[k].ph} data-testid={k} autoComplete="off" spellCheck={false} data-1p-ignore data-lpignore="true" data-form-type="other" />
                <p className="mt-1 text-[11px] text-ink/50" dir="ltr">{PIXEL_INFO[k].where}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="card space-y-4">
          <div><h2 className="h2 mb-0">{p("tokensTitle")}</h2><p className="text-sm text-ink/60">{p("tokensSub")}</p></div>
          <div className="grid gap-5 md:grid-cols-2">
            {TOKEN_KEYS.map((k) => (
              <div key={k}>
                <label className="label">{TOKEN_INFO[k].label}</label>
                <input name={k} type="text" dir="ltr" className="input [-webkit-text-security:disc] [text-security:disc]" autoComplete="off" spellCheck={false} autoCapitalize="off" data-1p-ignore data-lpignore="true" data-form-type="other" placeholder={p("keepHint")} data-testid={k} />
                <div className="mt-1 flex items-center justify-between gap-2 text-[11px]">
                  <span className={tokens[k] ? "text-emerald-700" : "text-ink/50"} data-testid={`${k}-state`}>{tokens[k] ? p("saved", { last: tokens[k].slice(-4) }) : p("notSaved")}</span>
                  {tokens[k] && <label className="flex items-center gap-1 text-red-700"><input type="checkbox" name={`remove_${k}`} className="accent-red-700" />{p("removeToken")}</label>}
                </div>
                <p className="mt-1 text-[11px] text-ink/50" dir="ltr">{TOKEN_INFO[k].where}</p>
              </div>
            ))}
          </div>
        </section>
        <SubmitButton data-testid="save-tracking">{p("save")}</SubmitButton>
      </form>

      <section className="card space-y-3">
        <h2 className="h2 mb-0">{p("eventsTitle")}</h2>
        <ul className="list-inside list-disc text-sm text-ink/70">
          <li>{p("eventPage")}</li><li>{p("eventSignup")}</li><li>{p("eventCampaign")}</li>
        </ul>
      </section>
      <section className="card space-y-3">
        <div><h2 className="h2 mb-0">{p("testTitle")}</h2><p className="text-sm text-ink/60">{p("testSub")}</p></div>
        <TestEvent t={testT} />
      </section>
    </div>
  );
}
