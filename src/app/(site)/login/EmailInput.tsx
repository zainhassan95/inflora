"use client";
import { useState } from "react";
import { suggestEmail } from "@/lib/email-typo";

/** Email field that offers a fix for common typos (gmail.con → gmail.com) after the person leaves the field. */
export function EmailInput({ didYouMean }: { didYouMean: string }) {
  const [value, setValue] = useState("");
  const [hint, setHint] = useState<string | null>(null);
  return (
    <>
      <input className="input" name="email" type="email" required dir="ltr" value={value}
        onChange={(e) => { setValue(e.target.value); if (hint) setHint(suggestEmail(e.target.value)); }}
        onBlur={() => setHint(suggestEmail(value))} />
      {hint && (
        <button type="button" className="mt-1 block text-start text-sm text-red-700" data-testid="email-suggestion" onClick={() => { setValue(hint); setHint(null); }}>
          ⚠️ {didYouMean} <span dir="ltr" className="font-semibold underline">{hint}</span>؟
        </button>
      )}
    </>
  );
}
