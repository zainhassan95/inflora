import { getT } from "@/lib/i18n";
import { LoginForm } from "./AuthForms";

export default async function LoginPage() {
  const { t, lang } = await getT();
  const keys = ["email", "password", "login", "noAccount", "signup", "errNotConfirmed", "errBadLogin", "errRateLimit", "checkEmailTo", "checkJunk", "resendEmail", "resentEmail", "resendIn", "errWaitMinute", "errEmail", "errEmailTypo", "didYouMean"];
  return (
    <div className="mx-auto max-w-sm">
      <h1 className="h1 mb-6 text-center">{t("login")}</h1>
      <div className="card"><LoginForm t={{ ...Object.fromEntries(keys.map((k) => [k, t(k)])), forgot: lang === "ar" ? "نسيت كلمة المرور؟" : "Forgot password?" }} /></div>
    </div>
  );
}
