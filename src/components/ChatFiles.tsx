"use client";
import { useState } from "react";
import { getBrowserClient } from "@/lib/supabase/client";

export type Attached = { path: string; name: string; type: string; size: number; url?: string };
type Uploading = { id: string; name: string };
type Linker = (name: string, type: string, size: number) => Promise<{ path: string; token: string } | null>;

export const ACCEPT = "image/*,video/mp4,video/quicktime,video/webm,application/pdf,application/zip,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt";
const MAX = 10 * 1024 * 1024;
const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const isImg = (t: string) => t.startsWith("image/");
const isVid = (t: string) => t.startsWith("video/");

/** Picks files and uploads them straight to the private chat storage with one-time links from the server. */
export function useAttachments(link: Linker, ar: boolean) {
  const [files, setFiles] = useState<Attached[]>([]);
  const [uploading, setUploading] = useState<Uploading[]>([]);
  const [error, setError] = useState<string | null>(null);
  const add = async (list: FileList | null) => {
    setError(null);
    for (const file of Array.from(list ?? [])) {
      if (files.length + uploading.length >= 5) { setError(ar ? "حد أقصى ٥ ملفات في الرسالة." : "Up to 5 files per message."); break; }
      const type = file.type || "application/octet-stream";
      if (file.size > MAX) { setError(ar ? `«${file.name}» أكبر من ١٠ ميغا.` : `"${file.name}" is over 10 MB.`); continue; }
      const id = crypto.randomUUID();
      setUploading((u) => [...u, { id, name: file.name }]);
      try {
        const l = await link(file.name, type, file.size);
        if (!l) throw new Error("type");
        const { error: e } = await getBrowserClient().storage.from("chat").uploadToSignedUrl(l.path, l.token, file, { contentType: type });
        if (e) throw e;
        setFiles((f) => [...f, { path: l.path, name: file.name, type, size: file.size, url: URL.createObjectURL(file) }]);
      } catch {
        setError(ar ? `ما قدرنا نرفع «${file.name}». المسموح: صور، فيديو، PDF، ملفات أوفيس أو ZIP حتى ١٠ ميغا.` : `Couldn't upload "${file.name}". Allowed: photos, videos, PDF, Office files or ZIP up to 10 MB.`);
      } finally {
        setUploading((u) => u.filter((x) => x.id !== id));
      }
    }
  };
  const remove = (path: string) => setFiles((f) => f.filter((x) => x.path !== path));
  const reset = () => { setFiles([]); setError(null); };
  const json = JSON.stringify(files.map(({ path, name, type, size }) => ({ path, name, type, size })));
  return { files, uploading, error, add, remove, reset, json, busy: uploading.length > 0 };
}

export function AttachButton({ onPick, ar, testId = "chat-attach" }: { onPick: (l: FileList | null) => void; ar: boolean; testId?: string }) {
  return (
    <label className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink/70 hover:bg-stone" title={ar ? "إرفاق صورة أو ملف" : "Attach a photo or file"}>
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m21 11-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 7" /></svg>
      <input type="file" multiple accept={ACCEPT} className="sr-only" data-testid={testId} onChange={(e) => { onPick(e.target.files); e.target.value = ""; }} />
    </label>
  );
}

/** Files waiting to be sent, with a remove button. */
export function PendingFiles({ a, ar }: { a: ReturnType<typeof useAttachments>; ar: boolean }) {
  if (!a.files.length && !a.uploading.length && !a.error) return null;
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap gap-2">
        {a.files.map((f) => (
          <span key={f.path} className="relative flex items-center gap-2 rounded-lg border border-ink/10 bg-white p-1 pe-2 text-xs" data-testid="pending-file">
            {isImg(f.type) && f.url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={f.url} alt="" className="h-10 w-10 rounded object-cover" /> : <FileIcon />}
            <span className="max-w-[8rem] truncate">{f.name}</span>
            <button type="button" onClick={() => a.remove(f.path)} className="text-ink/50 hover:text-red-700" aria-label={ar ? "إزالة" : "Remove"}>✕</button>
          </span>
        ))}
        {a.uploading.map((u) => <span key={u.id} className="flex items-center gap-2 rounded-lg border border-dashed border-ink/20 px-2 py-1 text-xs text-ink/60"><span className="h-3 w-3 animate-spin rounded-full border-2 border-ink/30 border-t-ink" />{u.name}</span>)}
      </div>
      {a.error && <p className="text-xs text-red-700" data-testid="attach-error">{a.error}</p>}
    </div>
  );
}

/** Files inside a message: photos and videos shown in place, other files as a download chip. */
export function MessageFiles({ files, mine }: { files: Attached[]; mine: boolean }) {
  if (!files?.length) return null;
  return (
    <div className="mt-1 space-y-1.5" data-testid="message-files">
      {files.map((f) =>
        isImg(f.type) && f.url ? (
          <a key={f.path} href={f.url} target="_blank" rel="noreferrer" className="block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.url} alt={f.name} className="max-h-60 w-full rounded-xl object-cover" data-testid="message-image" />
          </a>
        ) : isVid(f.type) && f.url ? (
          <video key={f.path} src={f.url} controls playsInline className="max-h-60 w-full rounded-xl bg-black" />
        ) : (
          <a key={f.path} href={f.url} target="_blank" rel="noreferrer" download={f.name} className={`flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs ${mine ? "bg-white/10" : "bg-stone/70"}`} data-testid="message-file">
            <FileIcon />
            <span className="min-w-0 flex-1"><span className="block truncate font-medium">{f.name}</span><span className="opacity-60">{kb(f.size)}</span></span>
            <span aria-hidden>⬇</span>
          </a>
        ),
      )}
    </div>
  );
}

function FileIcon() {
  return <svg viewBox="0 0 24 24" className="h-8 w-8 shrink-0 opacity-70" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></svg>;
}
