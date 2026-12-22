import "server-only";
import { createClient } from "@supabase/supabase-js";

/** Server-only client with full access. Used only where no user session exists yet (the photo chosen at sign-up). */
export function getAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return null;
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
