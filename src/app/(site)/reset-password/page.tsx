import Link from "next/link";
import { getT } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import Form from "./Form";

export const metadata = { title: "Inflora · New password" };

export default async function ResetPasswordPage() {
  const { lang } = await getT();
  const ar = lang === "ar";
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return (
      <div className="mx-auto max-w-sm text-center">
        <h1 className="h1 mb-3">{ar ? "انتهت صلاحية الرابط" : "This link has expired"}</h1>
        <p className="mb-6 text-sm text-ink/60">{ar ? "اطلب رابطاً جديداً لاختيار كلمة المرور." : "Ask for a new link to choose your password."}</p>
        <Link className="btn" href="/forgot-password">{ar ? "إرسال رابط جديد" : "Send a new link"}</Link>
      </div>
    );
  }
  const t = ar
    ? { password: "كلمة المرور الجديدة", confirm: "تأكيد كلمة المرور", save: "حفظ كلمة المرور", short: "كلمة المرور يجب أن تكون 8 أحرف على الأقل.", match: "كلمتا المرور غير متطابقتين.", same: "اختر كلمة مرور مختلفة عن السابقة.", expired: "انتهت الجلسة. اطلب رابطاً جديداً.", failed: "تعذّر الحفظ. حاول مرة أخرى." }
    : { password: "New password", confirm: "Confirm password", save: "Save password", short: "Use at least 8 characters.", match: "The passwords don't match.", same: "Choose a password different from your old one.", expired: "Your session ended. Ask for a new link.", failed: "Couldn't save. Please try again." };
  return (
    <div className="mx-auto max-w-sm">
      <h1 className="h1 mb-2 text-center">{ar ? "اختر كلمة مرور جديدة" : "Choose a new password"}</h1>
      <p className="mb-6 text-center text-sm text-ink/60" dir="ltr">{user.email}</p>
      <div className="card"><Form t={t} /></div>
    </div>
  );
}
