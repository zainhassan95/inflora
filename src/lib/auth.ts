import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Profile = {
  id: string;
  role: "blogger" | "business" | "admin";
  is_admin: boolean;
  staff_level: "super" | "staff" | null;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  status: "incomplete" | "pending" | "approved" | "rejected" | "suspended";
  review_note: string | null;
  created_at: string;
};

/**
 * The signed-in user and their profile, read once per request (shared by the header and the page).
 * getClaims verifies the session token locally when the project uses signing keys, saving a trip to the auth server.
 */
export const getMe = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const sub = data?.claims?.sub as string | undefined;
  if (!sub) return { supabase, user: null, profile: null as Profile | null };
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", sub).maybeSingle();
  return { supabase, user: { id: sub, email: (data?.claims?.email as string) ?? null }, profile: profile as Profile | null };
});

export async function requireMe() {
  const me = await getMe();
  if (!me.user || !me.profile) redirect("/login");
  return me as { supabase: typeof me.supabase; user: NonNullable<typeof me.user>; profile: Profile };
}

/** Back-office pages: anyone who isn't signed-in staff goes to the separate admin sign-in. */
export async function requireAdmin() {
  const me = await getMe();
  if (!me.user || !me.profile || !isAdmin(me.profile)) redirect("/admin/login");
  return me as { supabase: typeof me.supabase; user: NonNullable<typeof me.user>; profile: Profile };
}

/** Staff management, site settings, tracking and the database: super admins only. */
export async function requireSuper() {
  const me = await requireAdmin();
  if (me.profile.staff_level !== "super") redirect("/admin?error=super");
  return me;
}

export const isSuper = (p: Pick<Profile, "staff_level"> | null | undefined) => p?.staff_level === "super";

/** Upload a file from a form into the public media bucket under the user's folder. */
export async function uploadMedia(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  file: FormDataEntryValue | null,
  name: string
): Promise<string | null> {
  if (!file || typeof file === "string" || file.size === 0) return null;
  if (file.size > 5 * 1024 * 1024) throw new Error("File too large (max 5 MB)");
  if (!file.type.startsWith("image/")) throw new Error("Please upload an image");
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${userId}/${name}-${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from("media").upload(path, file, { upsert: true, contentType: file.type });
  if (error) throw new Error(error.message);
  return supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
}

/** Admin is a permission: a business (or influencer) account can also be an admin. */
export function isAdmin(p: Pick<Profile, "role" | "is_admin" | "status"> | null | undefined) {
  return !!p && p.status === "approved" && (p.role === "admin" || p.is_admin);
}
