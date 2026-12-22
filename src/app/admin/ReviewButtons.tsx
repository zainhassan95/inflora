import { t, type Lang } from "@/lib/i18n";
import { reviewAccount } from "./actions";
import SubmitButton from "@/components/SubmitButton";

export default function ReviewButtons({ id, status, lang }: { id: string; status: string; lang: Lang }) {
  const decisions = status === "pending" ? ["approve", "reject"] : status === "approved" ? ["suspend"] : ["reactivate"];
  return (
    <form className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <input className="input max-w-xs" name="note" placeholder={t(lang, "notePlaceholder")} />
      {decisions.map((d) => (
        <SubmitButton key={d} formAction={reviewAccount.bind(null, d)} data-decision={d} className={d === "approve" || d === "reactivate" ? "btn" : "btn-outline"}>{t(lang, d)}</SubmitButton>
      ))}
    </form>
  );
}
