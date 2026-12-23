"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { subscribeAuthed } from "@/lib/supabase/client";

/** Bell with the unread count; updates live when a new notification arrives. */
export default function NotificationBell({ userId, initial, label, href = "/notifications", className = "btn-ghost relative hover:bg-white/10" }: { userId: string; initial: number; label: string; href?: string; className?: string }) {
  const [count, setCount] = useState(initial);
  const router = useRouter();
  useEffect(() => setCount(initial), [initial]);
  useEffect(() => {
    return subscribeAuthed(`bell-${userId}`, (ch) => {
      ch.on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` }, () => {
        setCount((c) => c + 1);
        router.refresh();
      });
    });
  }, [userId, router]);
  return (
    <Link href={href} className={className} aria-label={label}>
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0" />
      </svg>
      {count > 0 && (
        <span data-testid="bell-count" className="absolute -top-0.5 end-0.5 min-w-[18px] rounded-full bg-sand px-1 text-center text-[11px] font-semibold leading-[18px] text-ink">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </Link>
  );
}
