"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

type W = { fbq?: (...a: unknown[]) => void; ttq?: { page: () => void }; snaptr?: (...a: unknown[]) => void };

/** The pixels count the first page view themselves; this counts the pages visited after it, without a full reload. */
export default function PixelPageViews() {
  const path = usePathname();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const w = window as unknown as W;
    w.fbq?.("track", "PageView");
    w.ttq?.page();
    w.snaptr?.("track", "PAGE_VIEW");
  }, [path]);
  return null;
}
