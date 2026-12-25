export default function TermsCheckbox({ ar }: { ar: boolean }) {
  return (
    <label className="flex cursor-pointer items-start gap-2 rounded-lg bg-black/[0.03] p-3 text-sm">
      <input type="checkbox" name="terms" value="yes" required className="mt-1 h-4 w-4 shrink-0 accent-ink" data-testid="terms-checkbox" />
      <span>
        {ar ? "أوافق على " : "I agree to the "}
        <a href="/terms" target="_blank" className="font-medium underline">{ar ? "الشروط والأحكام" : "Terms and Conditions"}</a>
        <span className="mt-1 block text-xs text-ink/55">{ar
          ? "منها: البلوقر لا يفوّت موعد التصوير أبداً، و٣ مرات تعني حذف الحساب. وصاحب المشروع لا يسترجع المبلغ بعد إطلاق الحملة."
          : "Including: influencers never miss a shoot date (3 times means the account is deleted), and businesses get no refund once a campaign is launched."}</span>
      </span>
    </label>
  );
}
