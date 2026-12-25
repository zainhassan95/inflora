"use client";
import { useActionState, useEffect, useState } from "react";
import { resendConfirmation, type ResendState } from "./actions";

type T = Record<string, string>;

/** "Check your Junk folder" tip plus a button that sends the confirmation email again (60-second wait between sends). */
export function ResendConfirm({ email, t, initialWait = 60 }: { email: string; t: T; initialWait?: number }) {
  const [state, action, pending] = useActionState<ResendState, FormData>(resendConfirmation, undefined);
  const [wait, setWait] = useState(initialWait);
  useEffect(() => { if (state?.ok) setWait(60); }, [state]);
  useEffect(() => { if (wait <= 0) return; const id = setTimeout(() => setWait((w) => w - 1), 1000); return () => clearTimeout(id); }, [wait]);
  return (
    <form action={action} className="space-y-2 text-sm" data-testid="resend-confirm">
      <input type="hidden" name="email" value={email} />
      <p className="text-ink/70">{t.checkJunk}</p>
      {state?.ok && <p className="text-emerald-700" data-testid="resent">{t.resentEmail}</p>}
      {state?.error && <p className="text-red-700">{t[state.error] ?? state.error}</p>}
      <button className="btn-outline w-full" disabled={pending || wait > 0} data-testid="resend-email">
        {wait > 0 ? t.resendIn.replace("{s}", String(wait)) : t.resendEmail}
      </button>
    </form>
  );
}
