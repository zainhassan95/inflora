import { NextResponse } from "next/server";
import { requireSuper } from "@/lib/auth";
import { getAdminClient } from "@/lib/supabase/admin";
import { cell, findTable } from "../tables";

/** Download a whole table as CSV (owner only). Opens in Excel with Arabic text intact. */
export async function GET(req: Request) {
  await requireSuper();
  const t = findTable(new URL(req.url).searchParams.get("table"));
  const admin = getAdminClient();
  if (!t || !admin) return new NextResponse("Not found", { status: 404 });
  const rows: Record<string, unknown>[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await admin.from(t.name).select("*").order(t.order, { ascending: false }).range(from, from + 999);
    if (error) return new NextResponse(error.message, { status: 500 });
    rows.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  const esc = (s: string) => (/[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s);
  const csv = "\uFEFF" + [cols.join(","), ...rows.map((r) => cols.map((c) => esc(cell(r[c]))).join(","))].join("\r\n");
  return new NextResponse(csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="inflora-${t.name}-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" },
  });
}
