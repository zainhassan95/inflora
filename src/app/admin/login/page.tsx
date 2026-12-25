import Link from "next/link";
import { redirect } from "next/navigation";
import { getMe, isAdmin } from "@/lib/auth";
import { getLang } from "@/lib/i18n";
import { portalText } from "@/lib/portal-text";
import LoginForm from "./LoginForm";

export const metadata = { title: "Inflora · Admin sign-in", robots: { index: false, follow: false } };

export default async function AdminLogin() {
  const { profile } = await getMe();
  if (isAdmin(profile)) redirect("/admin");
  const lang = await getLang();
  const p = portalText(lang);
  const t = Object.fromEntries((["email", "password", "signIn", "wrong", "noAccess", "forgot"] as const).map((k) => [k, p(k)]));
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-ink p-12 text-sand lg:flex">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/inflora-wordmark-light.png" alt="inflora" className="h-10 w-fit" dir="ltr" />
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-sand/60">Inflora</div>
          <h1 className="mt-3 font-serif text-5xl text-cream">{p("portal")}</h1>
          <p className="mt-4 max-w-sm text-sand/70">{p("signInSub")}</p>
        </div>
        <div className="text-xs text-sand/40">Where Influence Grows</div>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/inflora-wordmark-dark.png" alt="inflora" className="mb-10 h-9 w-fit lg:hidden" dir="ltr" />
          <h2 className="font-serif text-3xl">{p("signInTitle")}</h2>
          <p className="mb-8 mt-1 text-sm text-ink/60">{p("signInSub")}</p>
          <LoginForm t={t} />
          <Link href="/" className="mt-8 block text-center text-sm text-ink/55 hover:underline">{p("backToSite")}</Link>
        </div>
      </div>
    </div>
  );
}
