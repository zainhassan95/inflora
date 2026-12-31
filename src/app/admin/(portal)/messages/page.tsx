import { waLink } from "@/lib/whatsapp";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getLang } from "@/lib/i18n";
import { getAdminClient } from "@/lib/supabase/admin";
import LiveRefresh from "@/components/LiveRefresh";
import { setThreadStatus } from "@/app/support-actions";
import ReplyBox from "./ReplyBox";
import { isUnread, signFiles, type ChatFile } from "@/lib/support";
import { MessageFiles } from "@/components/ChatFiles";

type Thread = { id: string; user_id: string | null; name: string; email: string | null; status: "open" | "closed"; last_message_at: string; last_sender: string; admin_seen_at: string | null };

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ t?: string; f?: string }> }) {
  const { supabase } = await requireAdmin();
  const lang = await getLang(); const ar = lang === "ar";
  const sp = await searchParams;
  const db = getAdminClient() ?? supabase;
  const f = sp.f === "closed" || sp.f === "all" ? sp.f : "open";
  let q = db.from("support_threads").select("id, user_id, name, email, status, last_message_at, last_sender, admin_seen_at").order("last_message_at", { ascending: false }).limit(200);
  if (f !== "all") q = q.eq("status", f);
  const { data } = await q;
  const threads = (data ?? []) as Thread[];
  const ids = threads.map((t) => t.id);
  const { data: lastMsgs } = ids.length ? await db.from("support_messages").select("thread_id, body, created_at").in("thread_id", ids).order("created_at", { ascending: false }).limit(1000) : { data: [] };
  const preview = new Map<string, string>();
  for (const m of lastMsgs ?? []) if (!preview.has(m.thread_id)) preview.set(m.thread_id, m.body || "📎");

  const current = sp.t ? ((await db.from("support_threads").select("id, user_id, name, email, status, last_message_at, last_sender, admin_seen_at").eq("id", sp.t).maybeSingle()).data as Thread | null) : null;
  const messages = current ? await signFiles(((await db.from("support_messages").select("id, sender, body, created_at, files").eq("thread_id", current.id).order("created_at").limit(500)).data ?? []) as { id: string; sender: string; body: string; created_at: string; files: ChatFile[] }[]) : [];
  const account = current?.user_id ? (await db.from("profiles").select("role, phone").eq("id", current.user_id).maybeSingle()).data : null;
  if (current && isUnread(current)) await db.from("support_threads").update({ admin_seen_at: new Date().toISOString() }).eq("id", current.id);

  const when = (iso: string) => new Date(iso).toLocaleString(ar ? "ar-KW" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const tab = (k: string, label: string) => <Link href={`/admin/messages?f=${k}`} className={`chip ${f === k ? "bg-ink text-cream" : ""}`}>{label}</Link>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="h1 mb-0">{ar ? "الرسائل" : "Messages"}</h1>
          <p className="text-sm text-ink/60">{ar ? "رسائل «تحدث معنا» من الزوار والبلوقرز وأصحاب المشاريع. ردّك يظهر لهم مباشرة في نافذة المحادثة." : "“Talk to us” messages from visitors, influencers and brands. Your reply shows up in their chat box straight away."}</p>
        </div>
        <LiveRefresh table="support_messages" filter="sender=eq.visitor" label={ar ? "تحديث مباشر" : "Live"} />
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <section className="card p-3" data-testid="thread-list">
          <div className="mb-3 flex gap-2 text-sm">{tab("open", ar ? "مفتوحة" : "Open")}{tab("closed", ar ? "مغلقة" : "Closed")}{tab("all", ar ? "الكل" : "All")}</div>
          {!threads.length && <p className="p-3 text-sm text-ink/60">{ar ? "ما في رسائل هنا." : "No messages here."}</p>}
          <ul className="divide-y divide-ink/10">
            {threads.map((t) => (
              <li key={t.id}>
                <Link href={`/admin/messages?f=${f}&t=${t.id}`} className={`block rounded-xl p-3 hover:bg-stone/60 ${current?.id === t.id ? "bg-stone" : ""}`} data-testid="thread">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`truncate ${isUnread(t) ? "font-bold" : "font-medium"}`}>{t.name}</span>
                    <span className="shrink-0 text-[11px] text-ink/50">{when(t.last_message_at)}</span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-2">
                    <span className="truncate text-xs text-ink/60">{t.last_sender === "admin" ? (ar ? "أنت: " : "You: ") : ""}{preview.get(t.id)}</span>
                    {isUnread(t) && <span className="ms-auto h-2.5 w-2.5 shrink-0 rounded-full bg-red-600" data-testid="thread-unread" />}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="card flex min-h-[28rem] flex-col p-0" data-testid="conversation">
          {!current ? (
            <p className="m-auto p-6 text-sm text-ink/60">{ar ? "اختر محادثة من القائمة." : "Choose a conversation."}</p>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink/10 p-4">
                <div>
                  <div className="font-semibold">{current.name}</div>
                  <div className="text-xs text-ink/60">
                    {current.email && <a href={`mailto:${current.email}`} className="underline" dir="ltr">{current.email}</a>}
                    {account?.phone && <> · <span dir="ltr">{account.phone}</span>{waLink(account.phone) && <> · <a href={waLink(account.phone)!} target="_blank" rel="noreferrer" className="font-medium text-[#128C7E] underline">{ar ? "واتساب" : "WhatsApp"}</a></>}</>}
                    {current.user_id ? <> · <Link href={`/admin/users/${current.user_id}`} className="underline">{ar ? (account?.role === "business" ? "صاحب مشروع" : account?.role === "blogger" ? "بلوقر" : "حساب") : account?.role ?? "account"}</Link></> : <> · {ar ? "زائر بدون حساب" : "Visitor (no account)"}</>}
                  </div>
                </div>
                <form action={setThreadStatus.bind(null, current.id, current.status === "open" ? "closed" : "open")}>
                  <button className="btn-outline text-sm" data-testid="toggle-thread">{current.status === "open" ? (ar ? "إغلاق المحادثة" : "Close chat") : (ar ? "إعادة فتح" : "Reopen")}</button>
                </form>
              </div>
              <div className="flex-1 space-y-2 overflow-y-auto bg-cream/40 p-4 text-sm" data-testid="admin-messages">
                {messages.map((m) => (
                  <div key={m.id} className={`flex ${m.sender !== "visitor" ? "justify-start" : "justify-end"}`}>
                    <div className={`max-w-[80%] whitespace-pre-wrap break-words rounded-2xl px-3 py-2 ${m.sender === "admin" ? "bg-ink text-cream" : m.sender === "bot" ? "border border-dashed border-ink/20 bg-stone/60 text-ink/80" : "bg-white shadow-sm"}`}>
                      <div className={`mb-0.5 text-[10px] ${m.sender === "admin" ? "text-sand/70" : "text-ink/45"}`}>{m.sender === "admin" ? (ar ? "فريق إنفلورا" : "Inflora team") : m.sender === "bot" ? (ar ? "🤖 رد آلي" : "🤖 Auto reply") : current.name} · {when(m.created_at)}</div>
                      {m.body}
                      <MessageFiles files={m.files ?? []} mine={m.sender === "admin"} />
                    </div>
                  </div>
                ))}
              </div>
              <ReplyBox threadId={current.id} lang={lang} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
