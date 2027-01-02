import { COUNTRY_LIST } from "@/lib/tidy";

/** The country picker used on every profile form. */
export default function CountrySelect({ lang, value, className = "input" }: { lang: string; value?: string | null; className?: string }) {
  const v = value || "Kuwait";
  const known = COUNTRY_LIST.some(([en]) => en === v);
  return (
    <select name="country" defaultValue={v} className={className} data-testid="country-select">
      {!known && <option value={v}>{v}</option>}
      {COUNTRY_LIST.map(([en, ar]) => <option key={en} value={en}>{lang === "ar" ? ar : en}</option>)}
    </select>
  );
}
