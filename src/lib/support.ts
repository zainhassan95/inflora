import "server-only";
import { cookies } from "next/headers";
import { getAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const CHAT_COOKIE = "inflora_chat";
export type ChatFile = { path: string; name: string; type: string; size: number; url?: string };
export type ChatMessage = { id: string; sender: "visitor" | "admin" | "bot"; body: string; created_at: string; files: ChatFile[] };

/* ---------- Files: private bucket "chat", 10 MB each, up to 5 per message ---------- */
export const CHAT_BUCKET = "chat";
export const MAX_FILE = 10 * 1024 * 1024;
const ALLOWED = /^(image\/(jpeg|png|webp|gif|heic|heif)|video\/(mp4|quicktime|webm)|application\/(pdf|zip|x-zip-compressed|msword|vnd\.openxmlformats-officedocument\.(wordprocessingml\.document|spreadsheetml\.sheet|presentationml\.presentation)|vnd\.ms-excel|vnd\.ms-powerpoint)|text\/plain)$/;
export const fileAllowed = (type: string, size: number) => ALLOWED.test(type) && size > 0 && size <= MAX_FILE;
export const safeName = (n: string) => (n.normalize("NFC").replace(/[^\p{L}\p{N}._-]+/gu, "-").replace(/-+/g, "-").slice(-80) || "file");

/** A one-time upload link into the conversation's private folder. */
export async function uploadLink(folder: string, name: string, type: string, size: number) {
  const db = getAdminClient();
  if (!db || !fileAllowed(type, size)) return null;
  const path = `${folder}/${crypto.randomUUID()}-${safeName(name)}`;
  const { data, error } = await db.storage.from(CHAT_BUCKET).createSignedUploadUrl(path);
  return error || !data ? null : { path, token: data.token };
}

/** Checks files sent with a message: they must sit in the sender's own folder. */
export function cleanFiles(raw: unknown, folder: string): ChatFile[] | null {
  let list: unknown;
  try { list = typeof raw === "string" && raw ? JSON.parse(raw) : []; } catch { return null; }
  if (!Array.isArray(list) || list.length > 5) return null;
  const out: ChatFile[] = [];
  for (const f of list) {
    if (!f || typeof f.path !== "string" || !f.path.startsWith(`${folder}/`) || f.path.includes("..")) return null;
    if (!fileAllowed(String(f.type), Number(f.size))) return null;
    out.push({ path: f.path, name: String(f.name ?? "file").slice(0, 120), type: String(f.type), size: Number(f.size) });
  }
  return out;
}

/** Adds short-lived (2 hour) view links to the files of these messages. */
export async function signFiles<T extends { files: ChatFile[] }>(msgs: T[]): Promise<T[]> {
  const db = getAdminClient();
  const paths = msgs.flatMap((m) => (m.files ?? []).map((f) => f.path));
  if (!db || !paths.length) return msgs;
  const { data } = await db.storage.from(CHAT_BUCKET).createSignedUrls(paths, 7200);
  const url = new Map((data ?? []).map((d) => [d.path, d.signedUrl]));
  return msgs.map((m) => ({ ...m, files: (m.files ?? []).map((f) => ({ ...f, url: url.get(f.path) ?? undefined })) }));
}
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
  const { data } = await db.from("support_messages").select("id, sender, body, created_at, files").eq("thread_id", threadId).order("created_at").limit(300);
  return signFiles((data ?? []) as ChatMessage[]);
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
