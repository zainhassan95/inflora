"use client";
import { useActionState } from "react";
import { setNewPassword, type NewPasswordState } from "./actions";

export default function Form({ t }: { t: Record<string, string> }) {
  const [state, action, pending] = useActionState<NewPasswordState, FormData>(setNewPassword, undefined);
  return (
    <form action={action} className="space-y-4">
      <div><label className="label">{t.password}</label><input className="input" name="password" type="password" minLength={8} required dir="ltr" autoComplete="new-password" /></div>
      <div><label className="label">{t.confirm}</label><input className="input" name="confirm" type="password" minLength={8} required dir="ltr" autoComplete="new-password" /></div>
      {state?.error && <p className="text-sm text-red-700" role="alert">{t[state.error]}</p>}
      <button className="btn w-full" disabled={pending} data-testid="reset-save">{t.save}</button>
    </form>
  );
}
