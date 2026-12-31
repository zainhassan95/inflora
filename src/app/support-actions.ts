"use server";
import { matchFaq, norm } from "@/lib/faq";
import { getSettings } from "@/lib/settings";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { getAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth";
import { CHAT_COOKIE, chatVisitor, cleanFiles, findThread, notifyAdmins, threadMessages, uploadLink, type ChatMessage, type ChatThread } from "@/lib/support";

export type ChatState = { status: "open" | "closed" | null; messages: ChatMessage[]; needsContact: boolean; name: string | null; unread: number; error?: string };

const COOKIE_OPTS = { httpOnly: true, sameSite: "lax" as const, secure: true, path: "/", maxAge: 60 * 60 * 24 * 180 };

/** The visitor's private file folder: by account, or by the guest cookie (made here if needed). */
async function visitorFolder(create: boolean) {
  const v = await chatVisitor();
  if (v.userId) return { v, folder: `u/${v.userId}` };
  let token = v.guestToken;
  if (!token && create) { token = crypto.randomUUID(); (await cookies()).set(CHAT_COOKIE, token, COOKIE_OPTS); }
  return { v: { ...v, guestToken: token }, folder: token ? `g/${token}` : null };
}

/** A one-time link the browser uses to upload a file straight to the private chat storage. */
export async function chatUploadUrl(name: string, type: string, size: number) {
  const { folder } = await visitorFolder(true);
  return folder ? uploadLink(folder, name, type, size) : null;
}

/** What the chat box shows. With seen=true (box open) it also marks the team's replies as read. */
export async function loadChat(seen = false): Promise<ChatState> {
  const v = await chatVisitor();
  const t = await findThread(v);
  if (!t) return { status: null, messages: [], needsContact: !v.userId, name: v.name, unread: 0 };
  const messages = await threadMessages(t.id);
  const db = getAdminClient()!;
  const { data: th } = await db.from("support_threads").select("visitor_seen_at").eq("id", t.id).single();
  const since = th?.visitor_seen_at ? new Date(th.visitor_seen_at).getTime() : 0;
  const unread = seen ? 0 : messages.filter((m) => m.sender === "admin" && new Date(m.created_at).getTime() > since).length;
  if (seen) await db.from("support_threads").update({ visitor_seen_at: new Date().toISOString() }).eq("id", t.id);
  return { status: t.status, messages, needsContact: false, name: t.name, unread };
}

export async function sendChat(formData: FormData): Promise<ChatState> {
  const db = getAdminClient();
  const fail = async (error: string) => ({ ...(await loadChat(true)), error });
  if (!db) return fail("unavailable");
  const body = String(formData.get("body") ?? "").trim().slice(0, 2000);
  const lang = formData.get("lang") === "en" ? "en" : "ar";
  const { v, folder } = await visitorFolder(false);
  const files = folder ? cleanFiles(formData.get("files"), folder) : [];
  if (files === null) return fail("badFile");
  if (!body && !files.length) return fail("empty");
  const preview = body || `📎 ${files.map((f) => f.name).join(", ")}`;
  let t: ChatThread | null = await findThread(v);
  const now = new Date().toISOString();

  if (!t) {
    let name = v.name, email = v.email, token: string | null = null;
    if (!v.userId) {
      name = String(formData.get("name") ?? "").trim().slice(0, 120);
      email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 200);
      if (!name) return fail("needName");
      if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email)) return fail("needEmail");
      token = v.guestToken ?? crypto.randomUUID();
      (await cookies()).set(CHAT_COOKIE, token, COOKIE_OPTS);
    }
    const { data, error } = await db.from("support_threads")
      .insert({ user_id: v.userId, guest_token: token, name: name || email || "—", email, last_message_at: now, last_sender: "visitor" })
      .select("id, status, name, email, user_id").single();
    if (error || !data) return fail("unavailable");
    t = data as ChatThread;
    await db.from("support_messages").insert({ thread_id: t.id, sender: "visitor", body, files });
    await notifyAdmins(t.id, t.name, preview);
    await botReply(t.id, body, lang);
  } else {
    // A simple brake against flooding: at most 10 messages a minute.
    const { count } = await db.from("support_messages").select("id", { count: "exact", head: true })
      .eq("thread_id", t.id).eq("sender", "visitor").gte("created_at", new Date(Date.now() - 60_000).toISOString());
    if ((count ?? 0) >= 10) return fail("slowDown");
    const { data: last } = await db.from("support_messages").select("sender, created_at").eq("thread_id", t.id).order("created_at", { ascending: false }).limit(1).maybeSingle();
    await db.from("support_messages").insert({ thread_id: t.id, sender: "visitor", body, files });
    await db.from("support_threads").update({ status: "open", last_message_at: now, last_sender: "visitor", visitor_seen_at: now }).eq("id", t.id);
    const quiet = !last || last.sender === "admin" || t.status === "closed" || Date.now() - new Date(last.created_at).getTime() > 30 * 60_000;
    if (quiet) await notifyAdmins(t.id, t.name, preview);
    await botReply(t.id, body, lang);
  }
  return loadChat(true);
}

/* ---------- Automatic answers ---------- */
const STUCK = ["ما انحلت", "ماانحلت", "ما زال", "مازال", "نفس المشكل", "ما نفع", "مانفع", "لسه نفس", "للحين نفس", "still", "not working", "didn't work", "doesnt work"];
const BOT = {
  ar: {
    more: (wa: string) => `\n\nإذا ما انحلت مشكلتك، اكتب لنا التفاصيل هنا${wa ? ` أو تواصل معنا واتساب: ${wa}` : ""} 🤍`,
    hello: "أهلاً وسهلاً 👋 اختر سؤالك من «الأسئلة الشائعة» فوق، أو اكتب استفسارك وراح نساعدك.",
    stuck: (wa: string) => `آسفين إن المشكلة ما انحلت 🙏 فريقنا راح يشوف رسالتك ويرد عليك هنا بأقرب وقت.${wa ? `\nولو تبي رد أسرع، تواصل معنا مباشرة على الواتساب: ${wa}` : ""}`,
  },
  en: {
    more: (wa: string) => `\n\nIf that didn't solve it, write the details here${wa ? ` or WhatsApp us: ${wa}` : ""} 🤍`,
    hello: "Welcome 👋 Pick a question from “Common questions” above, or write yours and we'll help.",
    stuck: (wa: string) => `Sorry that didn't solve it 🙏 Our team will see your message and reply here soon.${wa ? `\nFor a faster answer, WhatsApp us: ${wa}` : ""}`,
  },
};

/** Answers common questions straight away; when it can't help (or the person is still stuck) it points to WhatsApp. */
async function botReply(threadId: string, body: string, lang: "ar" | "en") {
  const db = getAdminClient();
  if (!db || !body) return;
  const { data: recent } = await db.from("support_messages").select("sender, body, created_at").eq("thread_id", threadId).in("sender", ["bot", "admin"]).order("created_at", { ascending: false }).limit(6);
  const ago = (iso: string) => Date.now() - new Date(iso).getTime();
  // The team is already talking with this person: stay quiet
  if (recent?.some((r) => r.sender === "admin" && ago(r.created_at) < 3 * 3600_000)) return;
  const bots = (recent ?? []).filter((r) => r.sender === "bot" && ago(r.created_at) < 30 * 60_000);
  const digits = (await getSettings()).contact_whatsapp?.replace(/[^0-9]/g, "") ?? "";
  const wa = digits ? `https://wa.me/${digits}` : "";
  const B = BOT[lang];
  const said = (s: string) => bots.some((b) => b.body.startsWith(s.slice(0, 40)));
  const stuck = () => (said(B.stuck(wa)) ? null : B.stuck(wa));
  let reply: string | null;
  const m = matchFaq(body);
  if (STUCK.some((w) => norm(body).includes(norm(w)))) reply = stuck();
  else if (m === "greeting") reply = said(B.hello) ? null : B.hello;
  else if (m) reply = said(m.a[lang]) ? stuck() : m.a[lang] + B.more(wa);   // asked the same again: still stuck
  else reply = stuck();                                                      // no answer for this one
  if (reply) await db.from("support_messages").insert({ thread_id: threadId, sender: "bot", body: reply.slice(0, 2000) });
}

/* ---------- Admin side ---------- */
export async function adminUploadUrl(threadId: string, name: string, type: string, size: number) {
  await requireAdmin();
  return /^[0-9a-f-]{36}$/i.test(threadId) ? uploadLink(`a/${threadId}`, name, type, size) : null;
}

export async function adminReply(threadId: string, _: { error?: string; ok?: number } | undefined, formData: FormData) {
  const { user } = await requireAdmin();
  const db = getAdminClient();
  const body = String(formData.get("body") ?? "").trim().slice(0, 2000);
  const files = cleanFiles(formData.get("files"), `a/${threadId}`);
  if (files === null) return { error: "This file can't be sent (10 MB max; photos, videos, PDF, Office or ZIP)." };
  if (!db || (!body && !files.length)) return { error: "empty" };
  const { data: t } = await db.from("support_threads").select("id, user_id").eq("id", threadId).maybeSingle();
  if (!t) return { error: "notFound" };
  const now = new Date().toISOString();
  const { error } = await db.from("support_messages").insert({ thread_id: threadId, sender: "admin", admin_id: user.id, body, files });
  if (error) return { error: error.message };
  await db.from("support_threads").update({ status: "open", last_message_at: now, last_sender: "admin", admin_seen_at: now }).eq("id", threadId);
  if (t.user_id) await db.from("notifications").insert({ user_id: t.user_id, type: "support_reply", data: { thread_id: threadId, preview: (body || `📎 ${files.map((f) => f.name).join(", ")}`).slice(0, 80) } });
  revalidatePath("/admin", "layout");
  return { ok: Date.now() };
}

export async function setThreadStatus(threadId: string, status: "open" | "closed") {
  await requireAdmin();
  const db = getAdminClient();
  if (db) await db.from("support_threads").update({ status }).eq("id", threadId);
  revalidatePath("/admin", "layout");
}
