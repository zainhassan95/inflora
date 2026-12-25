"use client";
import { useActionState, useEffect, useRef } from "react";
import { adminReply, adminUploadUrl } from "@/app/support-actions";
import { AttachButton, PendingFiles, useAttachments } from "@/components/ChatFiles";

export default function ReplyBox({ threadId, lang }: { threadId: string; lang: string }) {
  const ar = lang === "ar";
  const [state, action, pending] = useActionState(adminReply.bind(null, threadId), undefined);
  const att = useAttachments((n, t, s) => adminUploadUrl(threadId, n, t, s), ar);
  const ref = useRef<HTMLFormElement>(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (state?.ok) { ref.current?.reset(); att.reset(); } }, [state]);
  return (
    <form ref={ref} action={action} className="space-y-2 border-t border-ink/10 p-3" data-testid="reply-form">
      <PendingFiles a={att} ar={ar} />
      <input type="hidden" name="files" value={att.json} />
      <div className="flex items-end gap-2">
        <AttachButton onPick={att.add} ar={ar} testId="reply-attach" />
        <textarea name="body" rows={2} maxLength={2000} className="input flex-1 resize-y" placeholder={ar ? "اكتب ردّك..." : "Write your reply..."} data-testid="reply-input"
          onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) e.currentTarget.form?.requestSubmit(); }} />
        <button className="btn" disabled={pending || att.busy} data-testid="reply-send">{ar ? "إرسال" : "Send"}</button>
      </div>
      {state?.error && state.error !== "empty" && <p className="text-xs text-red-700">{state.error}</p>}
    </form>
  );
}
