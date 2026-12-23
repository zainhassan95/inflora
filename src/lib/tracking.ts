import "server-only";
import { createHash } from "crypto";
import { getAdminClient } from "@/lib/supabase/admin";

/**
 * Server-side conversion events (Meta Conversions API, TikTok Events API, Snapchat Conversions API, GA4 Measurement Protocol).
 * Pixel IDs come from site_settings; tokens from secret_settings, read with the server key and never sent to browsers.
 * Each platform is used only when both its ID and its token are saved. Failures are logged, never shown to users.
 */
export type TrackEvent = "sign_up" | "campaign_created" | "test";
export type TrackUser = { id: string; email?: string | null; phone?: string | null; ip?: string | null; ua?: string | null; url?: string | null };
export type TrackResult = { platform: string; ok: boolean; status: number | string; detail?: string };

const NAMES: Record<TrackEvent, { meta: string; tiktok: string; snap: string; ga: string }> = {
  sign_up: { meta: "CompleteRegistration", tiktok: "CompleteRegistration", snap: "SIGN_UP", ga: "sign_up" },
  campaign_created: { meta: "CampaignCreated", tiktok: "SubmitForm", snap: "CUSTOM_EVENT_1", ga: "campaign_created" },
  test: { meta: "PageView", tiktok: "ViewContent", snap: "PAGE_VIEW", ga: "inflora_test" },
};

const sha = (v: string) => createHash("sha256").update(v).digest("hex");
const norm = {
  email: (e?: string | null) => (e ? sha(e.trim().toLowerCase()) : undefined),
  phone: (p?: string | null) => { const d = (p ?? "").replace(/\D/g, ""); return d.length >= 7 ? sha(d.startsWith("965") || d.length > 8 ? d : `965${d}`) : undefined; },
};

async function loadConfig() {
  const admin = getAdminClient();
  if (!admin) return null;
  const [{ data: pub }, { data: sec }] = await Promise.all([
    admin.from("site_settings").select("key, value"),
    admin.from("secret_settings").select("key, value"),
  ]);
  const c: Record<string, string> = {};
  for (const r of [...(pub ?? []), ...(sec ?? [])]) if (r.value) c[r.key] = r.value.trim();
  return c;
}

async function post(platform: string, url: string, body: unknown, headers: Record<string, string> = {}): Promise<TrackResult> {
  try {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000) });
    const text = (await r.text()).slice(0, 300);
    // TikTok answers 200 with a code in the body.
    let ok = r.ok;
    try { const j = JSON.parse(text); if (platform === "TikTok" && j.code !== 0) ok = false; } catch {}
    return { platform, ok, status: r.status, detail: text };
  } catch (e) {
    return { platform, ok: false, status: "error", detail: (e as Error).message };
  }
}

export async function trackServer(event: TrackEvent, user: TrackUser, opts: { testCode?: string; value?: Record<string, string | number> } = {}): Promise<TrackResult[]> {
  const c = await loadConfig();
  if (!c) return [];
  const n = NAMES[event];
  const now = Math.floor(Date.now() / 1000);
  const em = norm.email(user.email), ph = norm.phone(user.phone), ext = sha(user.id);
  const url = user.url || process.env.NEXT_PUBLIC_SITE_URL || "https://inflora-kw.netlify.app";
  const jobs: Promise<TrackResult>[] = [];
  const metaLike = {
    event_time: now, action_source: "website", event_source_url: url, event_id: `${event}-${user.id}-${now}`,
    user_data: { ...(em && { em: [em] }), ...(ph && { ph: [ph] }), external_id: [ext], ...(user.ip && { client_ip_address: user.ip }), ...(user.ua && { client_user_agent: user.ua }) },
    ...(opts.value && { custom_data: opts.value }),
  };

  if (c.pixel_meta && c.token_meta_capi)
    jobs.push(post("Meta", `https://graph.facebook.com/v21.0/${encodeURIComponent(c.pixel_meta)}/events?access_token=${encodeURIComponent(c.token_meta_capi)}`,
      { data: [{ event_name: n.meta, ...metaLike }], ...(opts.testCode && { test_event_code: opts.testCode }) }));

  if (c.pixel_tiktok && c.token_tiktok_events)
    jobs.push(post("TikTok", "https://business-api.tiktok.com/open_api/v1.3/event/track/", {
      event_source: "web", event_source_id: c.pixel_tiktok, ...(opts.testCode && { test_event_code: opts.testCode }),
      data: [{ event: n.tiktok, event_time: now, event_id: metaLike.event_id, page: { url },
        user: { ...(em && { email: em }), ...(ph && { phone: ph }), external_id: ext, ...(user.ip && { ip: user.ip }), ...(user.ua && { user_agent: user.ua }) } }],
    }, { "Access-Token": c.token_tiktok_events }));

  if (c.pixel_snapchat && c.token_snapchat_capi)
    jobs.push(post("Snapchat", `https://tr.snapchat.com/v3/${encodeURIComponent(c.pixel_snapchat)}/events?access_token=${encodeURIComponent(c.token_snapchat_capi)}`,
      { data: [{ event_name: n.snap, ...metaLike, action_source: "WEB" }] }));

  if (c.ga4_id && c.ga4_api_secret)
    jobs.push(post("Google Analytics", `https://www.google-analytics.com/mp/collect?measurement_id=${encodeURIComponent(c.ga4_id)}&api_secret=${encodeURIComponent(c.ga4_api_secret)}`,
      { client_id: `${ext.slice(0, 10)}.${now}`, user_id: user.id, events: [{ name: n.ga, params: { ...(opts.value ?? {}), engagement_time_msec: 1 } }] }));

  const results = await Promise.all(jobs);
  for (const r of results) if (!r.ok) console.error(`tracking ${event} ${r.platform} failed`, r.status, r.detail);
  return results;
}
