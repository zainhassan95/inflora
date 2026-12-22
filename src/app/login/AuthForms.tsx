"use client";
import { useActionState } from "react";
import Link from "next/link";
import { login, type AuthState } from "./actions";

type T = Record<string, string>;

export function LoginForm({ t }: { t: T }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(login, undefined);
  return (
    <form action={action} className="space-y-4">
      <div><label className="label">{t.email}</label><input className="input" name="email" type="email" required dir="ltr" /></div>
      <div><label className="label">{t.password}</label><input className="input" name="password" type="password" required dir="ltr" /></div>
      {state?.error && <p className="text-sm text-red-700">{state.error}</p>}
      <button className="btn w-full" disabled={pending}>{t.login}</button>
      <p className="text-center text-sm text-black/60">{t.noAccount} <Link className="underline" href="/signup">{t.signup}</Link></p>
    </form>
  );
}
