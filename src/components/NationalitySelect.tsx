import { NATIONALITY_LIST, tidyNationality } from "@/lib/tidy";

/** A fixed list of nationalities, so the same nationality is never written two ways. */
export default function NationalitySelect({ lang, value, required, className = "input" }: { lang: string; value?: string | null; required?: boolean; className?: string }) {
  const v = tidyNationality(value) ?? "";
  const known = !v || NATIONALITY_LIST.some((n) => n.key === v);
  return (
    <select name="nationality" defaultValue={v} required={required} className={className} data-testid="nationality-select">
      <option value="">{lang === "ar" ? "اختر" : "Choose"}</option>
      {!known && <option value={v}>{v}</option>}
      {NATIONALITY_LIST.map((n) => <option key={n.key} value={n.key}>{lang === "ar" ? n.ar : n.en}</option>)}
    </select>
  );
}
