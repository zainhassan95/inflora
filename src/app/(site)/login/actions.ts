"use server";
import { tidyArea, tidyNationality } from "@/lib/tidy";
import { TERMS_VERSION } from "@/lib/terms";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { NICHES } from "@/lib/i18n";
import { getAdminClient } from "@/lib/supabase/admin";
import { after } from "next/server";
import { trackServer } from "@/lib/tracking";
import { sendNewSignupEmail } from "@/lib/emails";
import { suggestEmail, surelyWrong } from "@/lib/email-typo";

export type AuthState = { error?: string; message?: string; email?: string } | undefined;

export async function login(_: AuthState, formData: FormData): Promise<AuthState> {
  const supabase = await createClient();
  const email = String(formData.get("email") || "").trim();
  if (surelyWrong(email)) return { error: "errEmailTypo", email: suggestEmail(email) ?? undefined };
  const { error } = await supabase.auth.signInWithPassword({ email, password: String(formData.get("password") || "") });
  if (error) {
    const m = error.message.toLowerCase();
    if (m.includes("not confirmed")) return { error: "errNotConfirmed", email };
    if (m.includes("invalid login")) return { error: "errBadLogin" };
    if (m.includes("rate limit")) return { error: "errRateLimit" };
    return { error: error.message };
  }
  redirect("/dashboard");
}

export async function signup(_: AuthState, formData: FormData): Promise<AuthState> {
  const supabase = await createClient();
  const role = formData.get("role") === "business" ? "business" : "blogger";
  const v = (k: string) => String(formData.get(k) || "").trim();
  const handle = (k: string) => v(k).replace(/^@/, "").replace(/^https?:\/\/[^/]+\/(add\/)?@?/i, "").replace(/\/.*$/, "");
  const extra: Record<string, string> =
    role === "business"
      ? { company_name: v("company_name"), instagram: handle("instagram") }
      : {
          instagram: handle("instagram"), tiktok: handle("tiktok"), snapchat: handle("snapchat"),
          age: v("age"), gender: v("gender"), nationality: tidyNationality(v("nationality")) ?? "", country: v("country"), area: tidyArea(v("area")) ?? "",
        };
  if (role === "business" && !extra.company_name) return { error: "companyName" };
  if (role === "blogger" && !extra.instagram && !extra.tiktok && !extra.snapchat) return { error: "needSocial" };
  const niches = formData.getAll("niches").map(String).filter((n) => (NICHES as readonly string[]).includes(n));
  if (role === "blogger" && !niches.length) return { error: "needInterest" };
  const avatar = formData.get("avatar");
  const hasPhoto = avatar instanceof File && avatar.size > 0;
  if (role === "blogger") {
    if (!hasPhoto) return { error: "needPhoto" };
    if (avatar.size > 5 * 1024 * 1024) return { error: "photoTooBig" };
    if (!avatar.type.startsWith("image/")) return { error: "needPhoto" };
  }
  if (formData.get("terms") !== "yes") return { error: "errTerms" };
  const email = String(formData.get("email") || "").trim();
  if (surelyWrong(email)) return { error: "errEmailTypo" };
  const origin = (await headers()).get("origin") || process.env.NEXT_PUBLIC_SITE_URL || "";
  const { data, error } = await supabase.auth.signUp({
    email,
    password: String(formData.get("password") || ""),
    options: {
      emailRedirectTo: `${origin}/auth/callback`,
      data: {
        role,
        full_name: String(formData.get("full_name") || "").trim(),
        phone: String(formData.get("phone") || "").trim(),
        ...extra,
        ...(role === "blogger" ? { niches } : {}),
      },
    },
  });
  if (error) {
    const m = error.message.toLowerCase();
    if (m.includes("rate limit")) return { error: "errRateLimit" };
    if (m.includes("already registered") || m.includes("already been registered")) return { error: "errEmailTaken" };
    if (m.includes("password")) return { error: "errPassword" };
    if (m.includes("invalid") && m.includes("email")) return { error: "errEmail" };
    return { error: error.message };
  }

  // Save the profile photo. Before the email is confirmed there is no session, so the server-only admin client does it.
  if (role === "blogger" && hasPhoto && data.user) {
    const store = getAdminClient() ?? (data.session ? supabase : null);
    if (store) {
      const ext = (avatar.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "jpg";
      const path = `${data.user.id}/avatar-${Date.now()}.${ext}`;
      const up = await store.storage.from("media").upload(path, avatar, { contentType: avatar.type, upsert: true });
      if (!up.error) {
        const url = store.storage.from("media").getPublicUrl(path).data.publicUrl;
        await store.from("blogger_profiles").update({ avatar_url: url }).eq("user_id", data.user.id);
      } else {
        console.error("avatar upload failed", up.error.message);
      }
    }
  }

  // Record the agreement to the terms (server key: users cannot change this column themselves).
  if (data.user) await getAdminClient()?.from("profiles").update({ terms_accepted_at: new Date().toISOString(), terms_version: TERMS_VERSION }).eq("id", data.user.id);

  if (data.user) {
    const h = await headers();
    const u = { id: data.user.id, email: data.user.email, phone: String(formData.get("phone") || ""),
      ip: h.get("x-nf-client-connection-ip") || h.get("x-forwarded-for")?.split(",")[0]?.trim() || null, ua: h.get("user-agent"), url: `${origin}/signup` };
    after(() => trackServer("sign_up", u, { value: { role } }).then(() => undefined));
    // Email the admins about the new account
    const signed = { id: data.user.id, role, name: v("full_name"), email, phone: v("phone"),
      details: (role === "business"
        ? [["المشروع", extra.company_name], ["إنستقرام", extra.instagram && `@${extra.instagram}`]]
        : [["إنستقرام", extra.instagram && `@${extra.instagram}`], ["تيك توك", extra.tiktok && `@${extra.tiktok}`], ["سناب", extra.snapchat], ["المنطقة", extra.area], ["الاهتمامات", niches.join("، ")]]) as [string, string][] };
    after(async () => {
      const admin = getAdminClient();
      if (!admin) return;
      const { data: admins } = await admin.from("profiles").select("email").eq("is_admin", true);
      await sendNewSignupEmail((admins ?? []).map((a) => a.email).filter(Boolean) as string[], signed);
    });
  }
  if (data.session) redirect("/dashboard");
  return { message: "checkEmail", email };
}

export type ResendState = { ok?: boolean; error?: string } | undefined;

/** Sends the sign-up confirmation email again (Supabase allows one per address about every minute). */
export async function resendConfirmation(_: ResendState, formData: FormData): Promise<ResendState> {
  const email = String(formData.get("email") || "").trim();
  if (!email.includes("@")) return { error: "errEmail" };
  const supabase = await createClient();
  const origin = (await headers()).get("origin") || process.env.NEXT_PUBLIC_SITE_URL || "";
  const { error } = await supabase.auth.resend({ type: "signup", email, options: { emailRedirectTo: `${origin}/auth/callback` } });
  if (error) {
    const m = error.message.toLowerCase();
    if (m.includes("rate limit") || m.includes("seconds")) return { error: "errWaitMinute" };
    return { error: error.message };
  }
  return { ok: true };
}
