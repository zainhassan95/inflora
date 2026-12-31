"use client";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { chatUploadUrl, loadChat, sendChat, type ChatState } from "@/app/support-actions";
import { AttachButton, MessageFiles, PendingFiles, useAttachments, type Attached } from "@/components/ChatFiles";
import { FAQS } from "@/lib/faq";

const TXT = {
  ar: {
    button: "تحدث معنا", title: "تحدث معنا", sub: "فريق إنفلورا يرد عليك هنا في أسرع وقت", hello: "أهلاً 👋 كيف نقدر نساعدك؟ اكتب سؤالك وراح نرد عليك هنا.",
    name: "اسمك", email: "إيميلك (عشان نقدر نرد عليك)", placeholder: "اكتب رسالتك...", send: "إرسال", closed: "تم إغلاق المحادثة. اكتب لنا إذا عندك سؤال ثاني.",
    team: "فريق إنفلورا", bot: "مساعد إنفلورا 🤖", faq: "الأسئلة الشائعة", talk: "ما لقيت جوابك؟ اكتب لنا تحت 👇", waMore: "أو تواصل معنا واتساب:", you: "أنت", needName: "اكتب اسمك.", needEmail: "اكتب إيميل صحيح عشان نقدر نرد عليك.", slowDown: "انتظر لحظة قبل ما ترسل رسائل أكثر.",
    unavailable: "تعذّر الإرسال، حاول مرة ثانية.", badFile: "ما قدرنا نرسل الملف. جرّب ترفعه مرة ثانية.", wait: "انتظر لين يخلص رفع الملفات.", empty: "اكتب رسالة.", later: "ما نحتاج تبقى هنا: لو طلعت من الموقع، ارجع لنفس الجهاز وافتح المحادثة تشوف ردّنا.",
  },
  en: {
    button: "Talk to us", title: "Talk to us", sub: "The Inflora team replies here as soon as we can", hello: "Hi 👋 How can we help? Write your question and we'll reply right here.",
    name: "Your name", email: "Your email (so we can reply)", placeholder: "Write a message...", send: "Send", closed: "This chat was closed. Write to us if you have another question.",
    team: "Inflora team", bot: "Inflora assistant 🤖", faq: "Common questions", talk: "Didn't find your answer? Write to us below 👇", waMore: "or WhatsApp us:", you: "You", needName: "Please enter your name.", needEmail: "Please enter a valid email so we can reply.", slowDown: "Please wait a moment before sending more.",
    unavailable: "Couldn't send. Please try again.", badFile: "Couldn't send the file. Try uploading it again.", wait: "Wait for the files to finish uploading.", empty: "Write a message.", later: "No need to wait here: come back on this device and open the chat to see our reply.",
  },
};

export default function ChatWidget({ lang, whatsapp }: { lang: string; whatsapp?: string }) {
  const T = TXT[lang === "ar" ? "ar" : "en"];
  const pathname = usePathname();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<ChatState | null>(null);
  const [pendingMsg, setPendingMsg] = useState<{ body: string; files: Attached[] } | null>(null);
  const [asked, setAsked] = useState<string[]>([]);
  const showFaq = true;
  const L = lang === "ar" ? "ar" : "en";
  const att = useAttachments(chatUploadUrl, lang === "ar");
  const [isPending, startTransition] = useTransition();
  const listRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const hidden = pathname?.startsWith("/admin");

  const refresh = useCallback((seen: boolean) => { loadChat(seen).then(setState).catch(() => {}); }, []);
  useEffect(() => { if (params.get("chat") === "open") setOpen(true); }, [params]);
  useEffect(() => {
    if (hidden) return;
    refresh(open);
    const id = setInterval(() => { if (document.visibilityState === "visible") refresh(open); }, open ? 4000 : 30000);
    return () => clearInterval(id);
  }, [open, hidden, refresh]);
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight }); }, [state?.messages.length, pendingMsg, open, asked.length]);

  if (hidden) return null;
  const submit = (fd: FormData) => {
    const body = String(fd.get("body") ?? "").trim();
    if (att.busy) { setState((st) => (st ? { ...st, error: "wait" } : st)); return; }
    if (!body && !att.files.length) return;
    setPendingMsg({ body, files: att.files });
    formRef.current?.reset();
    att.reset();
    startTransition(async () => {
      const next = await sendChat(fd).catch(() => null);
      setPendingMsg(null);
      if (next) setState(next);
      else setState((s) => (s ? { ...s, error: "unavailable" } : s));
    });
  };
  const time = (iso: string) => new Date(iso).toLocaleTimeString(lang === "ar" ? "ar-KW" : "en-GB", { hour: "2-digit", minute: "2-digit" });
  const err = state?.error ? (T as Record<string, string>)[state.error] ?? T.unavailable : null;

  return (
    <div className={`fixed end-4 z-50 flex flex-col items-end gap-3 print:hidden ${pathname?.startsWith("/campaigns/new") ? "bottom-24" : "bottom-4"}`} data-testid="chat-widget">
      {open && (
        <div className="flex h-[min(560px,calc(100dvh-6rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-2xl" data-testid="chat-panel">
          <div className="flex items-start justify-between gap-3 bg-ink px-4 py-3 text-cream">
            <div><div className="font-semibold">{T.title}</div><div className="text-xs text-sand/80">{T.sub}</div></div>
            <div className="flex shrink-0 items-center gap-1">
            {whatsapp && (
              <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 rounded-full bg-[#25D366] px-2.5 py-1 text-xs font-medium text-white hover:opacity-90" data-testid="chat-whatsapp">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.3z" /><path d="M9 8.5c0 3.3 3.2 6.5 6.5 6.5l1-1.4-1.8-1-1 .8c-1-.4-2.2-1.6-2.6-2.6l.8-1-1-1.8z" /></svg>
                {lang === "ar" ? "واتساب" : "WhatsApp"}
              </a>
            )}
            <button type="button" onClick={() => setOpen(false)} className="rounded-full p-1 text-sand hover:bg-white/10" aria-label="close" data-testid="chat-close">✕</button>
            </div>
          </div>
          <div ref={listRef} className="flex-1 space-y-2 overflow-y-auto bg-cream/40 p-3 text-sm" data-testid="chat-messages">
            <Bubble mine={false} who={T.team}>{T.hello}</Bubble>
            {showFaq && (
              <div className="space-y-1.5 py-1" data-testid="chat-faq">
                <div className="text-center text-[11px] font-medium text-ink/50">{T.faq}</div>
                <div className="flex flex-wrap justify-center gap-1.5">
                  {FAQS.map((f) => (
                    <button key={f.id} type="button" onClick={() => setAsked((a) => [...a, f.id])} className="rounded-full border border-ink/15 bg-white px-3 py-1.5 text-start text-xs hover:border-ink" data-faq={f.id}>{f.q[L]}</button>
                  ))}
                </div>
              </div>
            )}
            {asked.map((id, i) => {
              const f = FAQS.find((x) => x.id === id)!;
              return (
                <div key={i} className="space-y-2">
                  <Bubble mine who={T.you}>{f.q[L]}</Bubble>
                  <Bubble mine={false} who={T.bot}><Linked text={f.a[L]} />{"\n\n"}{T.talk}{whatsapp ? <>{" "}{T.waMore} <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="font-medium text-[#128C7E] underline">WhatsApp</a></> : null}</Bubble>
                </div>
              );
            })}
            {state?.messages.map((m) => (
              <Bubble key={m.id} mine={m.sender === "visitor"} who={m.sender === "visitor" ? T.you : m.sender === "bot" ? T.bot : T.team} time={time(m.created_at)} files={m.files}><Linked text={m.body} /></Bubble>
            ))}
            {pendingMsg && <Bubble mine who={T.you} faded files={pendingMsg.files}>{pendingMsg.body}</Bubble>}
            {state?.status === "closed" && <p className="py-1 text-center text-xs text-ink/50">{T.closed}</p>}
            {!!state?.messages.length && state.messages[state.messages.length - 1].sender === "visitor" && !pendingMsg && <p className="py-1 text-center text-[11px] text-ink/45">{T.later}</p>}
          </div>
          <form ref={formRef} action={submit} className="space-y-2 border-t border-ink/10 p-3" data-testid="chat-form">
            {state?.needsContact && (
              <div className="grid grid-cols-2 gap-2">
                <input name="name" className="input" placeholder={T.name} required autoComplete="name" data-testid="chat-name" />
                <input name="email" type="email" className="input" placeholder={T.email} required autoComplete="email" dir="ltr" data-testid="chat-email" />
              </div>
            )}
            {err && <p className="text-xs text-red-700" data-testid="chat-error">{err}</p>}
            <PendingFiles a={att} ar={lang === "ar"} />
            <input type="hidden" name="files" value={att.json} />
            <input type="hidden" name="lang" value={L} />
            <div className="flex items-end gap-1.5">
              <AttachButton onPick={att.add} ar={lang === "ar"} />
              <textarea name="body" rows={1} maxLength={2000} className="input max-h-32 min-h-[2.75rem] flex-1 resize-none" placeholder={T.placeholder} data-testid="chat-input"
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !("ontouchstart" in window)) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} />
              <button className="btn shrink-0" disabled={isPending || att.busy} data-testid="chat-send">{T.send}</button>
            </div>
          </form>
        </div>
      )}
      <button type="button" onClick={() => setOpen((o) => !o)} className="relative flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm font-medium text-cream shadow-lg transition hover:scale-105" data-testid="chat-button" aria-expanded={open}>
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" /></svg>
        {open ? null : T.button}
        {!open && !!state?.unread && <span className="absolute -top-1 -end-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] text-white" data-testid="chat-unread">{state.unread}</span>}
      </button>
    </div>
  );
}

/** Message text with web links (and getinflora.com/… paths) clickable. */
function Linked({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s]+|getinflora\.com\/[^\s،,)]*)/g);
  return <>{parts.map((p, i) => (i % 2 ? <a key={i} href={p.startsWith("http") ? p : `https://${p}`} target="_blank" rel="noreferrer" className="underline" dir="ltr">{p.includes("wa.me") ? "WhatsApp" : p.replace(/^https?:\/\//, "")}</a> : p))}</>;
}

function Bubble({ mine, who, time, faded, files, children }: { mine: boolean; who: string; time?: string; faded?: boolean; files?: Attached[]; children: React.ReactNode }) {
  return (
    <div className={`flex ${mine ? "justify-start" : "justify-end"}`}>
      <div className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3 py-2 ${mine ? "rounded-ss-sm bg-ink text-cream" : "rounded-se-sm bg-white text-ink shadow-sm"} ${faded ? "opacity-60" : ""}`} data-sender={mine ? "visitor" : "team"}>
        <div className={`mb-0.5 text-[10px] ${mine ? "text-sand/70" : "text-ink/45"}`}>{who}{time ? ` · ${time}` : ""}</div>
        {children}
        <MessageFiles files={files ?? []} mine={mine} />
      </div>
    </div>
  );
}
