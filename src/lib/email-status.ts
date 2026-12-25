import "server-only";
import { getAdminClient } from "@/lib/supabase/admin";

/** Ids of accounts that haven't confirmed their email yet (server only, for the admin pages). */
export async function unconfirmedIds(): Promise<Set<string>> {
  const admin = getAdminClient(); const out = new Set<string>();
  if (!admin) return out;
  for (let page = 1; page <= 20; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error || !data?.users.length) break;
    for (const u of data.users) if (!u.email_confirmed_at) out.add(u.id);
    if (data.users.length < 1000) break;
  }
  return out;
}
