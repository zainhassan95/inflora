import "server-only";
import { cookies } from "next/headers";
import { getAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const CHAT_COOKIE = "inflora_chat";
export type ChatMessage = { id: string; sender: "visitor" | "admin"; body: string; created_at: string };
export type ChatThread = { id: string; status: "open" | "closed"; name: string; email: string | null; user_id: string | null };

const UUID = /^[0-9a-f-]{36}$/i;

/** Who is chatting: the signed-in account, or a guest identified by a private random cookie. */
export async function chatVisitor() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let profile: { full_name: string | null; email: string | null } | null = null;
  if (user) profile = (await supabase.from("profiles").select("full_name, email").eq("id", user.id).maybeSingle()).data;
  const token = (await cookies()).get(CHAT_COOKIE)?.value;
  return { userId: user?.id ?? null, name: profile?.full_name || null, email: profile?.email || user?.email || null, guestToken: token && UUID.test(token) ? token : null };
}

/** The visitor's latest conversation (signed-in: by account; guest: by cookie). */
export async function findThread(v: Awaited<ReturnType<typeof chatVisitor>>): Promise<ChatThread | null> {
  const db = getAdminClient();
  if (!db) return null;
  let q = db.from("support_threads").select("id, status, name, email, user_id").order("last_message_at", { ascending: false }).limit(1);
  if (v.userId) q = q.eq("user_id", v.userId);
  else if (v.guestToken) q = q.eq("guest_token", v.guestToken).is("user_id", null);
  else return null;
  return ((await q.maybeSingle()).data as ChatThread | null) ?? null;
}

export async function threadMessages(threadId: string): Promise<ChatMessage[]> {
  const db = getAdminClient();
  if (!db) return [];
  const { data } = await db.from("support_messages").select("id, sender, body, created_at").eq("thread_id", threadId).order("created_at").limit(300);
  return (data ?? []) as ChatMessage[];
}

/** In-site notification to every admin (new conversation, or the visitor writes again after a reply / a quiet spell). */
export async function notifyAdmins(threadId: string, name: string, preview: string) {
  const db = getAdminClient();
  if (!db) return;
  const { data: admins } = await db.from("profiles").select("id").eq("status", "approved").or("role.eq.admin,is_admin.eq.true");
  if (!admins?.length) return;
  await db.from("notifications").insert(admins.map((a) => ({ user_id: a.id, type: "support_message", data: { thread_id: threadId, name, preview: preview.slice(0, 80) } })));
}

/** A conversation waiting for the team: the visitor wrote last and no admin has opened it since. */
export const isUnread = (t: { last_sender: string; last_message_at: string; admin_seen_at: string | null }) =>
  t.last_sender === "visitor" && (!t.admin_seen_at || new Date(t.admin_seen_at) < new Date(t.last_message_at));
