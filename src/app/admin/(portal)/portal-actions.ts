"use server";
import { tidyNationality } from "@/lib/tidy";
import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, requireSuper } from "@/lib/auth";
import { getAdminClient } from "@/lib/supabase/admin";
import { NICHES } from "@/lib/i18n";
import { PIXEL_KEYS, SETTINGS_TAG, SOCIAL_KEYS, TOKEN_KEYS } from "@/lib/settings";
import { trackServer, type TrackResult } from "@/lib/tracking";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const go = (path: string, error?: string): never =>
  redirect(`${path}${path.includes("?") ? "&" : "?"}${error ? `error=${encodeURIComponent(error)}` : "saved=1"}`);
type Sb = Awaited<ReturnType<typeof requireAdmin>>["supabase"];
const log = (sb: Sb, adminId: string, action: string, type: string, id: string | null, details: Record<string, unknown>) =>
  sb.from("admin_log").insert({ admin_id: adminId, action, target_type: type, target_id: id, details });
const authError = (m: string) => {
  const s = m.toLowerCase();
  if (s.includes("already") && s.includes("registered")) return "This email already has an account.";
  if (s.includes("password")) return "Password must be at least 8 characters.";
  return m;
};

/* ---------- Add an influencer or brand owner (created approved) ---------- */
export async function createAccount(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const path = "/admin/accounts/new";
  const role = str(formData, "role") === "business" ? "business" : "blogger";
  const email = str(formData, "email").toLowerCase(), password = String(formData.get("password") ?? "");
  if (!email || !email.includes("@")) go(path, "Enter a valid email.");
  if (password.length < 8) go(path, "Password must be at least 8 characters.");
  if (role === "business" && !str(formData, "company_name")) go(path, "Enter the company / brand name.");
  const h = (k: string) => str(formData, k).replace(/^@/, "");
  const meta: Record<string, unknown> = { role, full_name: str(formData, "full_name"), phone: str(formData, "phone"), instagram: h("instagram") };
  if (role === "business") meta.company_name = str(formData, "company_name");
  else Object.assign(meta, {
    tiktok: h("tiktok"), snapchat: h("snapchat"), area: str(formData, "area"), gender: str(formData, "gender"),
    age: str(formData, "age"), nationality: tidyNationality(str(formData, "nationality")) ?? "",
    niches: formData.getAll("niches").map(String).filter((n) => (NICHES as readonly string[]).includes(n)),
  });
  const admin = getAdminClient();
  if (!admin) go(path, "Adding accounts needs the server key (SUPABASE_SERVICE_ROLE_KEY).");
  const { data, error } = await admin!.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: meta });
  if (error || !data.user) return go(path, authError(error?.message ?? "Could not create the account."));
  await admin!.from("profiles").update({ status: "approved", reviewed_at: new Date().toISOString(), reviewed_by: user.id }).eq("id", data.user.id);
  await log(supabase, user.id, "create_account", "profile", data.user.id, { email, role });
  revalidatePath("/admin", "layout");
  redirect(`/admin/users/${data.user.id}?saved=1`);
}

/* ---------- Staff (owner only) ---------- */
export async function addStaff(formData: FormData) {
  const { supabase, user } = await requireSuper();
  const path = "/admin/staff";
  const email = str(formData, "email").toLowerCase();
  const level = str(formData, "level") === "super" ? "super" : "staff";
  if (!str(formData, "full_name")) go(path, "Enter the admin's name.");
  if (!email.includes("@")) go(path, "Enter a valid email.");
  const admin = getAdminClient();
  if (!admin) go(path, "Adding admins needs the server key (SUPABASE_SERVICE_ROLE_KEY).");
  // Invite by email: they get a link to choose their own password (the "invite" email template).
  const { data, error } = await admin!.auth.admin.inviteUserByEmail(email, {
    data: { full_name: str(formData, "full_name"), phone: str(formData, "phone") },
  });
  if (error || !data.user) return go(path, authError(error?.message ?? "Could not invite the admin."));
  // Admin access is set on the server only (app_metadata); a database trigger turns it into staff access.
  const { error: e2 } = await admin!.auth.admin.updateUserById(data.user.id, { app_metadata: { staff: level } });
  if (e2) {
    await admin!.auth.admin.deleteUser(data.user.id);
    return go(path, e2.message);
  }
  await log(supabase, user.id, "add_staff", "profile", data.user.id, { email, level, invited: true });
  revalidatePath("/admin/staff");
  redirect("/admin/staff?added=1");
}

/** Sends the set-your-password email again (e.g. the first one expired or went to spam). */
export async function resendInvite(id: string) {
  const { supabase, user } = await requireSuper();
  const { data: p } = await supabase.from("profiles").select("email").eq("id", id).single();
  if (!p?.email) go("/admin/staff", "Not found.");
  const { error } = await supabase.auth.resetPasswordForEmail(p!.email!);
  if (error) go("/admin/staff", /rate|seconds/i.test(error.message) ? "Please wait a minute before sending again." : error.message);
  await log(supabase, user.id, "resend_invite", "profile", id, { email: p!.email });
  redirect("/admin/staff?resent=1");
}

export async function setStaffLevel(id: string, level: "super" | "staff") {
  const { supabase, user } = await requireSuper();
  if (id === user.id) go("/admin/staff", "You can't change your own access.");
  const { error } = await supabase.from("profiles").update({ staff_level: level }).eq("id", id);
  if (error) go("/admin/staff", error.message);
  await log(supabase, user.id, "staff_level", "profile", id, { level });
  revalidatePath("/admin/staff");
  go("/admin/staff");
}

/** Staff-only accounts are deleted; a business or influencer account that was also staff just loses admin access. */
export async function removeStaff(id: string) {
  const { supabase, user } = await requireSuper();
  if (id === user.id) go("/admin/staff", "You can't remove yourself.");
  const { data: p } = await supabase.from("profiles").select("role, email").eq("id", id).single();
  if (!p) go("/admin/staff", "Not found.");
  if (p!.role === "admin") {
    const admin = getAdminClient();
    if (!admin) go("/admin/staff", "Removing staff needs the server key (SUPABASE_SERVICE_ROLE_KEY).");
    const { error } = await admin!.auth.admin.deleteUser(id);
    if (error) go("/admin/staff", error.message);
  } else {
    const { error } = await supabase.from("profiles").update({ is_admin: false, staff_level: null }).eq("id", id);
    if (error) go("/admin/staff", error.message);
  }
  await log(supabase, user.id, "remove_staff", "profile", id, { email: p!.email });
  revalidatePath("/admin/staff");
  go("/admin/staff");
}

/* ---------- Social & tracking (owner only) ---------- */
const TOKEN_LABEL: Record<string, string> = { token_meta_capi: "Meta Conversions API", token_tiktok_events: "TikTok Events API", token_snapchat_capi: "Snapchat Conversions API", ga4_api_secret: "Google Analytics API secret" };
export async function saveTracking(formData: FormData) {
  const { supabase, user } = await requireSuper();
  const path = "/admin/tracking";
  const now = new Date().toISOString();
  // A box with something that isn't an ID (often the login email the browser auto-filled) keeps its old value
  // instead of blocking the whole save, so tokens and other boxes still get saved.
  const { data: oldRows } = await supabase.from("site_settings").select("key, value").in("key", [...PIXEL_KEYS]);
  const old = Object.fromEntries((oldRows ?? []).map((r) => [r.key, r.value ?? ""]));
  const skipped: string[] = [];
  const pixelValue = (k: string) => {
    const v = str(formData, k);
    if (!v || /^[A-Za-z0-9_-]{3,40}$/.test(v)) return v;
    skipped.push(k);
    return old[k] ?? "";
  };
  const pub = [...SOCIAL_KEYS.map((key) => ({ key, value: str(formData, key) })), ...PIXEL_KEYS.map((key) => ({ key, value: pixelValue(key) }))]
    .map((r) => ({ ...r, updated_at: now, updated_by: user.id }));
  const { error } = await supabase.from("site_settings").upsert(pub);
  revalidateTag(SETTINGS_TAG);
  if (error) go(path, error.message);
  const changedTokens: string[] = [];
  for (const key of TOKEN_KEYS) {
    const v = str(formData, key);
    if (formData.get(`remove_${key}`) === "on") { await supabase.from("secret_settings").delete().eq("key", key); changedTokens.push(`${key}: removed`); }
    else if (v) {
      if (/^https?:\/\//i.test(v) || /[<>{}\s]/.test(v) || v.length < 20)
        go(path, `خانة ${TOKEN_LABEL[key] ?? key}: هذا مو توكن (رابط أو نص مثال). انسخ التوكن نفسه من صفحة البكسل ← Conversions API / Events API ← Generate token. · ${TOKEN_LABEL[key] ?? key}: that is a link or example text, not the token itself. Copy the generated token.`);
      const r = await supabase.from("secret_settings").upsert({ key, value: v, updated_at: now, updated_by: user.id });
      if (r.error) go(path, r.error.message);
      changedTokens.push(`${key}: updated`);
    }
  }
  // Tokens themselves are never written to the log.
  await log(supabase, user.id, "update_tracking", "settings", "tracking", { ...Object.fromEntries(pub.map((r) => [r.key, r.value])), tokens: changedTokens });
  revalidatePath("/", "layout");
  go(path, skipped.length ? `تم الحفظ، ما عدا: ${skipped.join("، ")} — كان فيها شي مو رقم تعريف (غالباً إيميل عبّاه المتصفح)، فبقت على قيمتها القديمة. · Saved, except ${skipped.join(", ")}: it held something that isn't an ID (often an email your browser filled in), so it kept its old value.` : undefined);
}

export async function testTracking(_: TrackResult[] | null, formData: FormData): Promise<TrackResult[] | null> {
  const { user, profile } = await requireSuper();
  return trackServer("test", { id: user.id, email: profile.email, phone: profile.phone }, { testCode: str(formData, "test_code") || undefined });
}

/* ---------- Confirm an account's email by hand (when the confirmation email never arrived) ---------- */
export async function confirmEmail(id: string, back: string) {
  const { supabase, user } = await requireAdmin();
  const path = back.startsWith("/admin") ? back : "/admin/accounts";
  const admin = getAdminClient();
  if (!admin) go(path, "Server key missing.");
  const { data, error } = await admin!.auth.admin.updateUserById(id, { email_confirm: true });
  if (error) go(path, error.message);
  await log(supabase, user.id, "confirm_email", "profile", id, { email: data.user?.email });
  revalidatePath("/admin", "layout");
  go(path);
}
