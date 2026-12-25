import "server-only";
import { getAdminClient } from "@/lib/supabase/admin";

/** Field keys, translated on the notifications page (pf_<key>). */
export type ProfileField = "name" | "phone" | "photo" | "bio" | "age" | "gender" | "nationality" | "country" | "area" | "interests" | "socials" | "stats" | "links" | "brand";

const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** The fields whose values differ between before and after. */
export function changedFields(pairs: [ProfileField, unknown, unknown][]): ProfileField[] {
  return [...new Set(pairs.filter(([, a, b]) => !same(a, b)).map(([k]) => k))];
}

/**
 * Tells every admin that an influencer or brand owner edited their profile, and what changed.
 * While the last such notice about this person is still unread, it is updated instead of adding another.
 */
export async function notifyProfileEdit(userId: string, name: string, role: string, fields: ProfileField[]) {
  const db = getAdminClient();
  if (!db || !fields.length) return;
  const { data: admins } = await db.from("profiles").select("id").eq("status", "approved").or("role.eq.admin,is_admin.eq.true");
  for (const a of admins ?? []) {
    if (a.id === userId) continue;
    const { data: open } = await db.from("notifications").select("id, data").eq("user_id", a.id).eq("type", "profile_updated").is("read_at", null).eq("data->>user_id", userId).limit(1).maybeSingle();
    if (open) {
      const merged = [...new Set([...String(open.data?.fields ?? "").split(",").filter(Boolean), ...fields])].join(",");
      await db.from("notifications").update({ data: { ...open.data, name, fields: merged }, created_at: new Date().toISOString() }).eq("id", open.id);
    } else {
      await db.from("notifications").insert({ user_id: a.id, type: "profile_updated", data: { user_id: userId, name, role, fields: fields.join(",") } });
    }
  }
}
