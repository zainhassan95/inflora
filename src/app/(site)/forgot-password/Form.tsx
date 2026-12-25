"use client";
import { useActionState } from "react";
import { requestReset, type ResetState } from "./actions";

export default function Form({ t }: { t: Record<string, string> }) {
  const [state, action, pending] = useActionState<ResetState, FormData>(requestReset, undefined);
  if (state?.sent) return <p className="rounded-xl bg-stone px-4 py-3 text-sm" role="status" data-testid="reset-sent">{t.sent}</p>;
  return (
    <form action={action} className="space-y-4">
      <div><label className="label">{t.email}</label><input className="input" name="email" type="email" required dir="ltr" autoComplete="email" /></div>
      {state?.error && <p className="text-sm text-red-700" role="alert">{t[state.error]}</p>}
      <button className="btn w-full" disabled={pending} data-testid="reset-request">{t.send}</button>
    </form>
  );
}
