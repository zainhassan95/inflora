"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { subscribeAuthed } from "@/lib/supabase/client";

/**
 * Re-renders the current page as soon as a matching row changes in the database,
 * e.g. when an influencer accepts an invitation the owner's page updates without a reload.
 */
export default function LiveRefresh({ table, filter, label }: { table: string; filter: string; label?: string }) {
  const router = useRouter();
  useEffect(() => {
    return subscribeAuthed(`live-${table}-${filter}`, (ch) => {
      ch.on("postgres_changes", { event: "*", schema: "public", table, filter }, () => router.refresh());
    });
  }, [table, filter, router]);
  if (!label) return null;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700">
      <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" /></span>
      {label}
    </span>
  );
}
