"use client";
import { useTransition } from "react";
import { quickDeleteAccount } from "./edit-actions";

/** Delete straight from a list, after the browser asks the admin to confirm. */
export default function DeleteAccountButton({ id, name, label, confirmText }: { id: string; name: string; label: string; confirmText: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      data-testid={`delete-${id}`}
      onClick={() => { if (window.confirm(confirmText.replace("{name}", name))) start(() => quickDeleteAccount(id)); }}
      className="rounded-full border border-red-200 px-3 py-1 text-xs text-red-700 hover:bg-red-50 disabled:opacity-50"
    >
      {pending ? "…" : label}
    </button>
  );
}
