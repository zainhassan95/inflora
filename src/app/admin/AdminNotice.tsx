/** Banner shown after an admin save: green when saved, red with the reason when not. */
export default function AdminNotice({ saved, error, savedText }: { saved?: string; error?: string; savedText: string }) {
  if (error) return <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900">{error}</p>;
  if (saved) return <p data-testid="saved" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">✓ {savedText}</p>;
  return null;
}
