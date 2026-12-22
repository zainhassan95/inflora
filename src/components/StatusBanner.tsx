import { t, type Lang } from "@/lib/i18n";
import type { Profile } from "@/lib/auth";

const tone: Record<Profile["status"], string> = {
  incomplete: "bg-amber-50 border-amber-200",
  pending: "bg-sky-50 border-sky-200",
  approved: "bg-emerald-50 border-emerald-200",
  rejected: "bg-red-50 border-red-200",
  suspended: "bg-red-50 border-red-200",
};

export function StatusBadge({ status, lang }: { status: Profile["status"]; lang: Lang }) {
  return <span className={`chip ${tone[status]}`}>{t(lang, `st_${status}`)}</span>;
}

export default function StatusBanner({ profile, lang }: { profile: Profile; lang: Lang }) {
  return (
    <div className={`rounded-xl border p-4 text-sm ${tone[profile.status]}`}>
      <div className="font-medium">{t(lang, `st_${profile.status}`)}</div>
      <div className="mt-1 text-black/70">{t(lang, `st_${profile.status}_msg`)}</div>
      {profile.review_note && (profile.status === "rejected" || profile.status === "suspended") && (
        <div className="mt-2"><span className="font-medium">{t(lang, "adminNote")}:</span> {profile.review_note}</div>
      )}
    </div>
  );
}
