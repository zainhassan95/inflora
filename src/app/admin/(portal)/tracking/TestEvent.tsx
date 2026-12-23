"use client";
import { useActionState } from "react";
import SubmitButton from "@/components/SubmitButton";
import { testTracking } from "../portal-actions";

export default function TestEvent({ t }: { t: Record<string, string> }) {
  const [results, action] = useActionState(testTracking, null);
  return (
    <form action={action} className="space-y-3">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[220px] flex-1"><label className="label">{t.testCode}</label><input name="test_code" dir="ltr" className="input" placeholder="TEST12345" /></div>
        <SubmitButton className="btn-outline" data-testid="send-test">{t.sendTest}</SubmitButton>
      </div>
      {results && (
        <ul className="space-y-1 text-sm" data-testid="test-results">
          {!results.length && <li className="text-ink/60">{t.testNone}</li>}
          {results.map((r) => (
            <li key={r.platform} className={`rounded-xl px-3 py-2 ${r.ok ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-900"}`}>
              <span className="font-medium">{r.platform}</span>: {r.ok ? `✓ ${t.ok}` : `✗ ${t.failed} (${r.status})`}
              {!r.ok && r.detail && <div className="mt-1 break-all text-xs opacity-75" dir="ltr">{r.detail}</div>}
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
