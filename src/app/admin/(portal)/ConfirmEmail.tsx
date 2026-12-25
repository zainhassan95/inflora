import { confirmEmail } from "./portal-actions";

/** "Email not confirmed" label, with a button that lets the person in without the email. */
export default function ConfirmEmail({ id, back, lang, button = true }: { id: string; back: string; lang: string; button?: boolean }) {
  const ar = lang === "ar";
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5" data-testid="unconfirmed">
      <span className="chip bg-amber-100 text-amber-900">{ar ? "الإيميل غير مؤكد" : "Email not confirmed"}</span>
      {button && (
        <form action={confirmEmail.bind(null, id, back)}>
          <button className="btn-ghost px-2 py-0.5 text-xs underline" data-testid="confirm-email" title={ar ? "يدخل الحساب بدون رابط الإيميل" : "Lets the account in without the email link"}>
            {ar ? "تأكيد يدوي" : "Confirm"}
          </button>
        </form>
      )}
    </span>
  );
}
