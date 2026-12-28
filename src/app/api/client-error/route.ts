import { getAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

/** Saves a browser error report (sent by the small script in the root layout). */
export async function POST(req: Request) {
  const raw = await req.text();
  if (raw.length > 20000) return new Response(null, { status: 413 });
  let b: { message?: string; stack?: string; url?: string } = {};
  try { b = JSON.parse(raw); } catch { return new Response(null, { status: 400 }); }
  const admin = getAdminClient();
  if (!admin || !b.message) return new Response(null, { status: 204 });
  // Skip noise from browser extensions and ad scripts
  if (/extension:\/\/|tiktok|snapchat|sc-static\.net|googletagmanager|google-analytics|facebook\.net|ResizeObserver loop/i.test(`${b.message} ${b.stack ?? ""}`)) return new Response(null, { status: 204 });
  let userId: string | null = null;
  try { userId = (await (await createClient()).auth.getUser()).data.user?.id ?? null; } catch { /* not signed in */ }
  await admin.from("client_errors").insert({
    message: String(b.message).slice(0, 1000), stack: b.stack ? String(b.stack).slice(0, 4000) : null,
    url: b.url ? String(b.url).slice(0, 500) : null, ua: (req.headers.get("user-agent") ?? "").slice(0, 400), user_id: userId,
  });
  return new Response(null, { status: 204 });
}
