import { getT, NICHES } from "@/lib/i18n";
import { SignupForm } from "../login/SignupForm";

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const { t, lang } = await getT();
  const { role } = await searchParams;
  const keys = ["accountType", "blogger", "business", "fullName", "phone", "email", "password", "signup", "haveAccount", "login", "checkEmail", "companyName", "instagramAccount", "tiktokAccount", "snapchatAccount", "socialsHint", "age", "gender", "female", "male", "choose", "nationality", "currentLocation", "country", "area", "areaPlaceholder", "otherCountry", "needSocial", "interests", "interestsHint", "needInterest", "profilePhoto", "profilePhotoHint", "choosePhoto", "changePhoto", "needPhoto", "photoTooBig", "errRateLimit", "errEmailTaken", "errPassword", "errEmailTypo", "didYouMean", "checkEmailTo", "checkJunk", "resendEmail", "resentEmail", "resendIn", "errWaitMinute", "errEmail", "errTerms"];
  const niches = NICHES.map((k) => ({ key: k, label: t(`n_${k}`), desc: t(`nd_${k}`) }));
  return (
    <div className="mx-auto max-w-lg">
      <h1 className="h1 mb-6 text-center">{t("signup")}</h1>
      <div className="card">
        <SignupForm t={{ ...Object.fromEntries(keys.map((k) => [k, t(k)])), lang }} role={role === "business" ? "business" : "blogger"} niches={niches} />
      </div>
    </div>
  );
}
