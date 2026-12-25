"use client";
import { useActionState, useEffect, useRef } from "react";
import { adminReply } from "@/app/support-actions";

export default function ReplyBox({ threadId, lang }: { threadId: string; lang: string }) {
  const ar = lang === "ar";
  const [state, action, pending] = useActionState(adminReply.bind(null, threadId), undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state?.ok) ref.current?.reset(); }, [state]);
  return (
    <form ref={ref} action={action} className="flex items-end gap-2 border-t border-ink/10 p-3" data-testid="reply-form">
      <textarea name="body" rows={2} required maxLength={2000} className="input flex-1 resize-y" placeholder={ar ? "اكتب ردّك..." : "Write your reply..."} data-testid="reply-input"
        onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) e.currentTarget.form?.requestSubmit(); }} />
      <button className="btn" disabled={pending} data-testid="reply-send">{ar ? "إرسال" : "Send"}</button>
      {state?.error && <p className="text-xs text-red-700">{state.error}</p>}
    </form>
  );
}
