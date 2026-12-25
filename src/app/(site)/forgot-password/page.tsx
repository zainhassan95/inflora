import Link from "next/link";
import { getT } from "@/lib/i18n";
import Form from "./Form";

export const metadata = { title: "Inflora · Forgot password" };

export default async function ForgotPasswordPage() {
  const { t, lang } = await getT();
  const ar = lang === "ar";
  const labels = ar
    ? { email: t("email"), send: "أرسل رابط إعادة التعيين", sent: "إذا كان هناك حساب بهذا البريد، أرسلنا له رابطاً لاختيار كلمة مرور جديدة. تفقّد بريدك (والرسائل غير المرغوبة).", wait: "انتظر دقيقة ثم حاول مرة أخرى." }
    : { email: t("email"), send: "Send reset link", sent: "If an account exists for this email, we've sent it a link to choose a new password. Check your inbox (and spam).", wait: "Please wait a minute and try again." };
  return (
    <div className="mx-auto max-w-sm">
      <h1 className="h1 mb-2 text-center">{ar ? "نسيت كلمة المرور؟" : "Forgot your password?"}</h1>
      <p className="mb-6 text-center text-sm text-ink/60">{ar ? "اكتب بريدك وسنرسل لك رابطاً لاختيار كلمة مرور جديدة." : "Enter your email and we'll send you a link to choose a new password."}</p>
      <div className="card"><Form t={{ ...labels, email: t("email") }} /></div>
      <p className="mt-4 text-center text-sm"><Link className="underline" href="/login">{ar ? "العودة لتسجيل الدخول" : "Back to sign in"}</Link></p>
    </div>
  );
}
