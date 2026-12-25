"use client";
import { EmailInput } from "./EmailInput";
import { useActionState } from "react";
import Link from "next/link";
import { login, type AuthState } from "./actions";
import { ResendConfirm } from "./ResendConfirm";

type T = Record<string, string>;

export function LoginForm({ t }: { t: T }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(login, undefined);
  return (
    <>
    <form action={action} className="space-y-4">
      <div><label className="label">{t.email}</label><EmailInput didYouMean={t.didYouMean} /></div>
      <div><label className="label">{t.password}</label><input className="input" name="password" type="password" required dir="ltr" /></div>
      <p className="-mt-2 text-end text-xs"><Link className="text-ink/60 underline" href="/forgot-password">{t.forgot}</Link></p>
      {state?.error && <p className="text-sm text-red-700" data-testid="login-error">{t[state.error] ?? state.error}</p>}
      <button className="btn w-full" disabled={pending}>{t.login}</button>
      <p className="text-center text-sm text-black/60">{t.noAccount} <Link className="underline" href="/signup">{t.signup}</Link></p>
    </form>
    {state?.error === "errNotConfirmed" && state.email && <div className="mt-4 border-t border-ink/10 pt-4"><ResendConfirm email={state.email} t={t} initialWait={0} /></div>}
    </>
  );
}
