"use client";
import { useActionState } from "react";
import { adminLogin } from "./actions";
import Link from "next/link";
import SubmitButton from "@/components/SubmitButton";

export default function LoginForm({ t }: { t: Record<string, string> }) {
  const [state, action] = useActionState(adminLogin, undefined);
  return (
    <form action={action} className="space-y-4">
      <div><label className="label">{t.email}</label><input name="email" type="email" required dir="ltr" autoComplete="username" className="input" /></div>
      <div><label className="label">{t.password}</label><input name="password" type="password" required dir="ltr" autoComplete="current-password" className="input" /></div>
      <p className="-mt-2 text-end text-xs"><Link className="text-ink/60 underline" href="/forgot-password">{t.forgot}</Link></p>
      {state?.error && <div role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700" data-testid="admin-login-error">{t[state.error]}</div>}
      <SubmitButton className="btn w-full justify-center" data-testid="admin-login">{t.signIn}</SubmitButton>
    </form>
  );
}
