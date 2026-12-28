"use client";
import { useEffect } from "react";

/** Shown instead of the browser's "Application error" screen if the whole page crashes. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    try {
      navigator.sendBeacon?.("/api/client-error", JSON.stringify({ message: `[page] ${error.message}`, stack: error.stack, url: location.href }));
      // A page opened before an update asks for files that no longer exist: reload once to get the new ones
      if (/ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module|Importing a module script failed/i.test(`${error.name} ${error.message}`) && !sessionStorage.getItem("reloaded")) {
        sessionStorage.setItem("reloaded", "1");
        location.reload();
      }
    } catch { /* ignore */ }
  }, [error]);
  return (
    <html lang="ar" dir="rtl">
      <body style={{ margin: 0, fontFamily: "Tahoma, Arial, sans-serif", background: "#f5f3ee", color: "#1a2320", display: "flex", minHeight: "100vh", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 24 }}>
        <div style={{ maxWidth: 420 }}>
          <h1 style={{ fontSize: 22 }}>صار خطأ بسيط أثناء تحميل الصفحة</h1>
          <p style={{ lineHeight: 1.8, color: "#4a524f" }}>جرّب تحدّث الصفحة. ولو تكرر، افتح الموقع من متصفح Safari أو Chrome مباشرة وطفّي خاصية الترجمة.</p>
          <p style={{ lineHeight: 1.8, color: "#4a524f", direction: "ltr" }}>Something went wrong while loading. Please reload the page.</p>
          <button onClick={() => { try { sessionStorage.removeItem("reloaded"); } catch {} location.reload(); }} style={{ background: "#1a2320", color: "#fff", border: 0, borderRadius: 999, padding: "12px 28px", fontSize: 15, cursor: "pointer", marginTop: 8 }}>تحديث الصفحة · Reload</button>
          <div><button onClick={() => reset()} style={{ background: "none", border: 0, color: "#4a524f", textDecoration: "underline", marginTop: 12, cursor: "pointer" }}>حاول مرة ثانية</button></div>
        </div>
      </body>
    </html>
  );
}
