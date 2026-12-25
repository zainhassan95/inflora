"use client";
import { useState, useTransition } from "react";
import MediaUpload from "@/components/MediaUpload";
import SiteMedia from "@/components/SiteMedia";
import { submitContent } from "@/app/(account)/campaigns/actions";

/** The influencer sends what they posted: links to the posts and/or screenshots and videos. */
export default function SubmitContentForm({ inviteId, lang, again = false }: { inviteId: string; lang: "ar" | "en"; again?: boolean }) {
  const L = lang === "ar";
  const [files, setFiles] = useState<string[]>([]);
  const [adding, setAdding] = useState("");
  const [msg, setMsg] = useState<{ error?: string; ok?: boolean }>({});
  const [pending, start] = useTransition();
  return (
    <form
      className="space-y-4 rounded-2xl border border-ink/15 bg-white p-5"
      data-testid="submit-content"
      action={(fd) => { fd.set("files", JSON.stringify(files)); start(async () => setMsg(await submitContent(inviteId, fd))); }}
    >
      <div>
        <h3 className="text-lg font-semibold">{again ? (L ? "أرسل المحتوى بعد التعديل" : "Send the updated content") : (L ? "أرسل المحتوى اللي نشرته" : "Send the content you posted")}</h3>
        <p className="text-sm text-ink/60">{L ? "حط روابط منشوراتك، أو ارفع صور الستوري وفيديوهاتك، عشان صاحب الحملة يشوفها ويعتمدها." : "Add links to your posts, or upload your story screenshots and videos, so the brand can see and approve them."}</p>
      </div>
      <div>
        <label className="label">{L ? "روابط المنشورات (رابط في كل سطر)" : "Post links (one per line)"}</label>
        <textarea name="links" rows={3} dir="ltr" className="input" placeholder={"https://www.instagram.com/p/...\nhttps://www.tiktok.com/@.../video/..."} data-testid="content-links" />
      </div>
      <div>
        <label className="label">{L ? "صور أو فيديوهات (للستوري مثلاً)" : "Photos or videos (e.g. your stories)"}</label>
        {files.length > 0 && (
          <div className="mb-2 grid grid-cols-3 gap-2">
            {files.map((f) => (
              <div key={f} className="relative overflow-hidden rounded-xl bg-stone">
                <SiteMedia url={f} className="aspect-[9/16] w-full object-cover" />
                <button type="button" onClick={() => setFiles(files.filter((x) => x !== f))} className="absolute end-1 top-1 rounded-full bg-black/60 px-2 text-xs text-white">×</button>
              </div>
            ))}
          </div>
        )}
        {files.length < 12 && <MediaUpload value={adding} lang={lang} testId="content-file" onChange={(url) => { if (url) { setFiles((f) => [...f, url]); setAdding(""); } }} />}
      </div>
      <div>
        <label className="label">{L ? "ملاحظة لصاحب الحملة (اختياري)" : "Note to the brand (optional)"}</label>
        <input name="note" className="input" placeholder={L ? "مثال: نزلت ٣ ستوريات ومنشور" : "e.g. I posted 3 stories and 1 post"} />
      </div>
      {msg.error && <p className="text-sm text-red-700">{msg.error}</p>}
      {msg.ok && <p className="text-sm text-emerald-700" data-testid="content-sent">✓ {L ? "وصل المحتوى لصاحب الحملة." : "The brand has your content."}</p>}
      <button className="btn" disabled={pending} data-testid="send-content">{pending ? (L ? "جاري الإرسال…" : "Sending…") : (L ? "إرسال المحتوى" : "Send content")}</button>
    </form>
  );
}
