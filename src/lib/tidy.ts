/** One name for every way people write the same nationality or area. */

type Nat = { key: string; ar: string; en: string; match: string[]; exact?: string[] };
// Order matters: "غير كويتي" and "بدون" are checked before "كويتي".
export const NATIONALITY_LIST: Nat[] = [
  { key: "Bedoon", ar: "غير محدد الجنسية", en: "Undetermined nationality", match: ["بدون", "غيرمحدد", "غيركويت", "nonkuwait", "bedoon", "bidoon", "stateless", "undetermined"], exact: ["nonkuwaiti", "noncitizen"] },
  { key: "Kuwaiti", ar: "كويتي", en: "Kuwaiti", match: ["كويت", "kuwait"] },
  { key: "Saudi", ar: "سعودي", en: "Saudi", match: ["سعود", "saudi"], exact: ["ksa"] },
  { key: "Emirati", ar: "إماراتي", en: "Emirati", match: ["امارات", "emira"], exact: ["uae"] },
  { key: "Qatari", ar: "قطري", en: "Qatari", match: ["قطر", "qatar"] },
  { key: "Bahraini", ar: "بحريني", en: "Bahraini", match: ["بحرين", "bahrain"] },
  { key: "Omani", ar: "عماني", en: "Omani", match: ["عمان", "oman"] },
  { key: "Iraqi", ar: "عراقي", en: "Iraqi", match: ["عراق", "iraq"] },
  { key: "Egyptian", ar: "مصري", en: "Egyptian", match: ["مصر", "egypt"] },
  { key: "Syrian", ar: "سوري", en: "Syrian", match: ["سوري", "syria"] },
  { key: "Jordanian", ar: "أردني", en: "Jordanian", match: ["اردن", "jordan"] },
  { key: "Lebanese", ar: "لبناني", en: "Lebanese", match: ["لبنان", "lebano", "lebane"] },
  { key: "Palestinian", ar: "فلسطيني", en: "Palestinian", match: ["فلسطين", "palestin"] },
  { key: "Yemeni", ar: "يمني", en: "Yemeni", match: ["يمن", "yemen"] },
  { key: "Sudanese", ar: "سوداني", en: "Sudanese", match: ["سودان", "sudan"] },
  { key: "Moroccan", ar: "مغربي", en: "Moroccan", match: ["مغرب", "morocc"] },
  { key: "Indian", ar: "هندي", en: "Indian", match: ["هند", "india"] },
  { key: "Pakistani", ar: "باكستاني", en: "Pakistani", match: ["باكستان", "pakistan"] },
  { key: "Filipino", ar: "فلبيني", en: "Filipino", match: ["فلبين", "filip", "philip"] },
  { key: "British", ar: "بريطاني", en: "British", match: ["بريطان", "british", "england", "english"], exact: ["uk"] },
  { key: "American", ar: "أمريكي", en: "American", match: ["امريك", "america"], exact: ["usa", "us"] },
  { key: "Other", ar: "جنسية أخرى", en: "Other", match: ["اخرى", "other"] },
];

const simplify = (s: string) => s.toLowerCase().normalize("NFC")
  .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[ًٌٍَُِّْـ]/g, "")
  .replace(/[^\p{L}\p{N}]+/gu, "");

/** The tidy nationality (stored as its English key), or the trimmed text when it is unknown. */
export function tidyNationality(raw: string | null | undefined): string | null {
  const t = (raw ?? "").trim();
  if (!t) return null;
  const s = simplify(t);
  for (const n of NATIONALITY_LIST) if (n.exact?.includes(s) || n.match.some((m) => s.includes(m)) || simplify(n.key) === s) return n.key;
  return t;
}
export const nationalityLabel = (v: string | null | undefined, lang: string) => {
  const key = tidyNationality(v);
  const n = NATIONALITY_LIST.find((x) => x.key === key);
  return n ? (lang === "ar" ? n.ar : n.en) : key ?? "";
};

// Areas typed in English, or with a different spelling, mapped to one Arabic name.
const AREA_ALIASES: Record<string, string> = {
  dasmaa: "الدسمة", dasma: "الدسمة", gernata: "غرناطة", granada: "غرناطة", ghernata: "غرناطة",
  mubarakalkbeer: "مبارك الكبير", mubarakalkabeer: "مبارك الكبير", mubarakalkabir: "مبارك الكبير",
  salmiya: "السالمية", salmiyah: "السالمية", hawally: "حولي", hawalli: "حولي", jabriya: "الجابرية", jabriyah: "الجابرية",
  farwaniya: "الفروانية", farwaniyah: "الفروانية", fahaheel: "الفحيحيل", jahra: "الجهراء", ahmadi: "الأحمدي",
  kuwaitcity: "مدينة الكويت", capital: "العاصمة", alasimah: "العاصمة", surra: "السرة", salwa: "سلوى", mishref: "مشرف",
  bayan: "بيان", rumaithiya: "الرميثية", khaitan: "خيطان", andalus: "الأندلس", alandalus: "الأندلس", qurain: "القرين", fintas: "الفنطاس",
  mangaf: "المنقف", sabahalsalem: "صباح السالم", sabahalsalem2: "صباح السالم", egaila: "العقيلة", ardiya: "العارضية", sulaibikhat: "الصليبيخات",
  qairawan: "القيروان", nahda: "النهضة", sabahalnasser: "صباح الناصر", jaberalahmad: "جابر الأحمد", london: "لندن",
};
// Arabic words commonly written with ه at the end instead of ة.
const TA_MARBUTA = ["العارضيه", "العاصمه", "الفروانيه", "النهضه", "السالميه", "الجابريه", "الرميثيه", "العقيله", "الدسمه", "غرناطه", "السره", "الصباحيه", "الفيحاء", "الشامية", "الشاميه", "الروضه", "القادسيه", "العديليه", "الخالديه", "الدعيه", "المنصوريه", "الشويخ", "الصليبيه", "الظهر", "الرقه", "المهبوله", "الاحمدي", "الصباحيه", "العدان", "المسيله", "الفنيطيس", "ابوفطيره", "القصور", "العمريه", "الرابيه", "الرحاب", "الاندلس"];
const AREA_FIX: Record<string, string> = { الاندلس: "الأندلس", الاحمدي: "الأحمدي", ابوفطيره: "أبو فطيرة" };

/** The tidy area name: English or other spellings become one Arabic name. */
export function tidyArea(raw: string | null | undefined): string | null {
  const t = (raw ?? "").trim().replace(/\s+/g, " ");
  if (!t) return null;
  const s = simplify(t);
  if (AREA_ALIASES[s]) return AREA_ALIASES[s];
  const plain = t.replace(/[أإآ]/g, "ا").replace(/\s+/g, "");
  if (AREA_FIX[plain]) return AREA_FIX[plain];
  if (TA_MARBUTA.includes(plain) && plain.endsWith("ه")) return t.replace(/ه$/, "ة");
  return t;
}
/** For grouping: two spellings of one area give the same key. */
export const areaKey = (raw: string | null | undefined) => simplify(tidyArea(raw) ?? "");

/** Countries offered for influencers and owners (key stored in English). */
export const COUNTRY_LIST: [string, string][] = [["Kuwait", "الكويت"], ["Saudi Arabia", "السعودية"], ["UAE", "الإمارات"], ["Qatar", "قطر"], ["Bahrain", "البحرين"], ["Oman", "عُمان"], ["Other", "دولة أخرى"]];
export const countryLabel = (v: string | null | undefined, lang: string) => {
  const c = COUNTRY_LIST.find(([en]) => en === v);
  return c ? (lang === "ar" ? c[1] : c[0]) : v ?? "";
};
/** A known country key, or Kuwait. */
export const tidyCountry = (v: string | null | undefined) => (COUNTRY_LIST.some(([en]) => en === v) ? v! : v?.trim() ? "Other" : "Kuwait");
