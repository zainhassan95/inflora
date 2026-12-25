"use client";
import { useState } from "react";
import { getBrowserClient } from "@/lib/supabase/client";
import { isVideo } from "@/lib/site-media";

const LIMIT = { image: 8, video: 50 }; // MB

/** Uploads a file straight from the browser to storage (so big videos work), then keeps its link in a hidden field. */
export default function MediaUpload({ name, value, onChange, kind = "both", lang, testId }: {
  name?: string; value: string; onChange: (url: string) => void; kind?: "image" | "video" | "both"; lang: "ar" | "en"; testId?: string;
}) {
  const L = lang === "ar";
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const accept = kind === "image" ? "image/*" : kind === "video" ? "video/mp4,video/webm,video/quicktime" : "image/*,video/mp4,video/webm,video/quicktime";

  async function upload(file: File) {
    setErr("");
    const video = file.type.startsWith("video/");
    if (!video && !file.type.startsWith("image/")) return setErr(L ? "اختر صورة أو فيديو." : "Choose an image or a video.");
    if ((kind === "image" && video) || (kind === "video" && !video)) return setErr(kind === "image" ? (L ? "اختر صورة." : "Choose an image.") : (L ? "اختر فيديو." : "Choose a video."));
    const max = video ? LIMIT.video : LIMIT.image;
    if (file.size > max * 1024 * 1024) return setErr(L ? `الملف كبير، الحد ${max} ميجا.` : `The file is too big (max ${max} MB).`);
    setBusy(true);
    try {
      const supabase = getBrowserClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error(L ? "سجّل الدخول من جديد." : "Please sign in again.");
      const ext = (file.name.split(".").pop() || (video ? "mp4" : "jpg")).toLowerCase().replace(/[^a-z0-9]/g, "");
      const path = `${user.id}/site/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext === "mov" ? "mov" : ext}`;
      const { error } = await supabase.storage.from("media").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
      if (error) throw error;
      onChange(supabase.storage.from("media").getPublicUrl(path).data.publicUrl);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      {name && <input type="hidden" name={name} value={value} />}
      {value ? (
        <div className="relative overflow-hidden rounded-xl bg-stone">
          {isVideo(value)
            ? <video src={value} className="aspect-video w-full object-cover" muted loop autoPlay playsInline />
            // eslint-disable-next-line @next/next/no-img-element
            : <img src={value} alt="" className="aspect-video w-full object-cover" />}
          <button type="button" onClick={() => onChange("")} className="absolute end-2 top-2 rounded-full bg-black/60 px-3 py-1 text-xs text-white">{L ? "إزالة" : "Remove"}</button>
        </div>
      ) : null}
      <label className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-ink/25 px-4 py-3 text-sm text-ink/70 hover:bg-stone/60 ${busy ? "pointer-events-none opacity-60" : ""}`}>
        <input type="file" accept={accept} className="sr-only" data-testid={testId} onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ""; }} />
        {busy ? (L ? "جاري الرفع…" : "Uploading…") : value ? (L ? "تغيير الملف" : "Replace file") : kind === "video" ? (L ? "+ رفع فيديو (حتى 50 ميجا)" : "+ Upload a video (up to 50 MB)") : kind === "image" ? (L ? "+ رفع صورة (حتى 8 ميجا)" : "+ Upload an image (up to 8 MB)") : (L ? "+ رفع صورة أو فيديو" : "+ Upload an image or video")}
      </label>
      {err && <p className="text-xs text-red-700">{err}</p>}
    </div>
  );
}
