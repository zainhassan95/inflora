import SiteMedia from "@/components/SiteMedia";
import SubmitButton from "@/components/SubmitButton";
import { reviewSubmission } from "@/app/(account)/campaigns/actions";

export type Submission = { id: string; influencer_id: string; links: string[]; files: string[]; note: string | null; status: string; feedback: string | null; created_at: string };

export const contentTone: Record<string, string> = {
  submitted: "bg-sky-50 border-sky-200 text-sky-900",
  approved: "bg-emerald-50 border-emerald-200 text-emerald-900",
  changes_requested: "bg-amber-50 border-amber-200 text-amber-900",
};
export const contentLabel = (s: string, L: boolean) =>
  ({ submitted: L ? "بانتظار المراجعة" : "Waiting for review", approved: L ? "معتمد" : "Approved", changes_requested: L ? "مطلوب تعديل" : "Changes requested" })[s] ?? s;

const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };

/** One piece of content: links, photos/videos, note, status; the owner can approve or ask for a change. */
export function SubmissionCard({ s, L, name, canReview }: { s: Submission; L: boolean; name?: string; canReview?: boolean }) {
  return (
    <div className="space-y-3 rounded-2xl border border-ink/10 bg-white p-4" data-testid={`submission-${s.status}`}>
      <div className="flex flex-wrap items-center gap-2">
        {name && <span className="font-medium">{name}</span>}
        <span className={`chip ${contentTone[s.status]}`}>{contentLabel(s.status, L)}</span>
        <span className="ms-auto text-xs text-ink/50" dir="ltr">{new Date(s.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span>
      </div>
      {s.links.length > 0 && (
        <ul className="space-y-1 text-sm">
          {s.links.map((l) => <li key={l}><a href={l} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 underline" dir="ltr">↗ {host(l)}</a></li>)}
        </ul>
      )}
      {s.files.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {s.files.map((f) => <a key={f} href={f} target="_blank" rel="noreferrer"><SiteMedia url={f} className="aspect-[9/16] w-full rounded-xl bg-stone object-cover" /></a>)}
        </div>
      )}
      {s.note && <p className="rounded-xl bg-stone/60 p-3 text-sm">{s.note}</p>}
      {s.feedback && <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm"><b>{L ? "ملاحظة صاحب الحملة:" : "Brand's note:"}</b> {s.feedback}</p>}
      {canReview && s.status === "submitted" && (
        <form className="flex flex-col gap-2 border-t border-ink/10 pt-3 sm:flex-row sm:items-center">
          <input name="feedback" className="input flex-1" placeholder={L ? "ملاحظة (مطلوبة لو تبي تعديل)" : "Note (needed if you want a change)"} />
          <SubmitButton formAction={reviewSubmission.bind(null, s.id, "approved")} data-testid="approve-content">✓ {L ? "اعتماد" : "Approve"}</SubmitButton>
          <SubmitButton formAction={reviewSubmission.bind(null, s.id, "changes_requested")} className="btn-outline" data-testid="request-changes">{L ? "طلب تعديل" : "Ask for a change"}</SubmitButton>
        </form>
      )}
    </div>
  );
}
