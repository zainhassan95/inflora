import TermsCheckbox from "@/components/TermsCheckbox";
import { acceptTerms } from "@/app/terms-actions";

export default function AcceptTerms({ ar, business }: { ar: boolean; business: boolean }) {
  return (
    <div className="mx-auto max-w-lg py-6" data-testid="accept-terms">
      <div className="card space-y-4">
        <h1 className="text-xl font-semibold">{ar ? "الشروط والأحكام الجديدة" : "New Terms and Conditions"}</h1>
        <p className="text-sm text-ink/70">{ar ? "قبل ما تكمل، نحتاج موافقتك على الشروط والأحكام. أهمها:" : "Before you continue, please agree to our Terms and Conditions. The key points:"}</p>
        <ul className="list-disc space-y-1 ps-5 text-sm font-medium">
          {business ? (
            <li>{ar ? "بعد إطلاق الحملة لا يمكن استرجاع المبلغ المدفوع." : "Once a campaign is launched, the amount paid cannot be refunded."}</li>
          ) : (
            <>
              <li>{ar ? "لا يُسمح بتفويت موعد التصوير لأي سبب كان." : "Missing a shoot date is not allowed for any reason."}</li>
              <li>{ar ? "إذا تكرر ٣ مرات، يُحذف حسابك نهائياً." : "If it happens 3 times, your account is permanently deleted."}</li>
            </>
          )}
        </ul>
        <form action={acceptTerms} className="space-y-3">
          <TermsCheckbox ar={ar} />
          <button className="btn w-full" data-testid="accept-terms-btn">{ar ? "موافق، كمّل" : "Agree and continue"}</button>
        </form>
      </div>
    </div>
  );
}
