import "server-only";
import { getAdminClient } from "@/lib/supabase/admin";
import { t } from "@/lib/i18n";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://getinflora.com";
const FROM = "Inflora <no-reply@getinflora.com>";
const INK = "#1a2320";
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const tx = (k: string, lang: "ar" | "en") => t(lang, k);

export type InviteCampaign = {
  id: string; title: string; brand: string; logo: string | null; reward_type: string; reward_details: string | null;
  deliverables: string | null; location_type: string; location_name: string | null; event_date: string | null; event_time: string | null;
};

/** The invitation email: Arabic first, then English, with the campaign's key details and a button to answer. */
export function inviteEmailHtml(c: InviteCampaign, name: string) {
  const link = `${SITE}/campaigns/${c.id}`;
  const first = esc((name || "").split(" ")[0]);
  const date = (lang: "ar" | "en") => c.event_date ? new Date(c.event_date + "T00:00").toLocaleDateString(lang === "ar" ? "ar-KW" : "en-GB", { weekday: "long", day: "numeric", month: "long" }) + (c.event_time ? ` · ${c.event_time.slice(0, 5)}` : "") : "";
  const rows = (lang: "ar" | "en") => ([
    [lang === "ar" ? "الحملة" : "Campaign", c.title],
    [lang === "ar" ? "المقابل" : "Reward", `${tx(`rw_${c.reward_type}`, lang)}${c.reward_details ? ` · ${c.reward_details}` : ""}`],
    [lang === "ar" ? "المطلوب" : "What's needed", c.deliverables ?? ""],
    [lang === "ar" ? "النوع" : "Type", `${tx(`lt_${c.location_type}`, lang)}${c.location_name ? ` · ${c.location_name}` : ""}`],
    [lang === "ar" ? "الموعد" : "Date", date(lang)],
  ] as [string, string][]).filter(([, v]) => v).map(([k, v]) =>
    `<tr><td style="padding:7px 0;color:#8a8f8c;width:96px;vertical-align:top;font-size:13px">${k}</td><td style="padding:7px 0;font-weight:600;font-size:14px" dir="auto">${esc(v)}</td></tr>`).join("");
  const block = (lang: "ar" | "en") => {
    const [dir, align] = lang === "ar" ? ["rtl", "right"] : ["ltr", "left"];
    const brand = esc(c.brand);
    const h = lang === "ar" ? `🎉 ${first ? `${first}، ` : ""}تم اختيارك لحملة جديدة!` : `🎉 ${first ? `${first}, you've` : "You've"} been chosen for a campaign!`;
    const p = lang === "ar" ? `اختارك <b>${brand}</b> لتعاون إعلاني عبر إنفلورا. شوف التفاصيل واقبل أو ارفض الدعوة من حسابك.` : `<b>${brand}</b> picked you for an ad collaboration on Inflora. See the details, then accept or decline in your account.`;
    const note = lang === "ar" ? "تذكير: عند قبول الدعوة، الالتزام بموعد التصوير ضروري حسب الشروط والأحكام." : "Reminder: once you accept, keeping the shoot date is required under our terms.";
    const btn = lang === "ar" ? "شوف الدعوة وردّ عليها" : "View and answer the invitation";
    return `<tr><td dir="${dir}" style="padding:8px 36px 26px;text-align:${align};font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:${INK}">
<h1 style="margin:0 0 10px;font-size:21px;line-height:1.4;font-weight:800">${h}</h1>
<p style="margin:0 0 16px;font-size:15px;line-height:1.8;color:#4a524f">${p}</p>
<table role="presentation" width="100%" style="border-top:1px solid #e5e2dc;border-bottom:1px solid #e5e2dc;margin-bottom:20px">${rows(lang)}</table>
<a href="${link}" style="display:inline-block;background:${INK};color:#ffffff;text-decoration:none;font-size:15px;font-weight:600;padding:13px 28px;border-radius:999px">${btn}</a>
<p style="margin:16px 0 0;font-size:12px;line-height:1.7;color:#8a8f8c">${note}</p>
</td></tr>`;
  };
  const logo = c.logo ? `<tr><td align="center" style="padding:4px 0 6px"><img src="${esc(c.logo)}" width="64" height="64" alt="${esc(c.brand)}" style="display:block;width:64px;height:64px;border-radius:999px;object-fit:cover;border:1px solid #e5e2dc"></td></tr>` : "";
  return `<!DOCTYPE html><html lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#efede8"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#efede8;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:20px">
<tr><td align="center" bgcolor="#1a2320" style="background:#1a2320;border-radius:20px 20px 0 0;padding:0"><img src="${SITE}/brand/email-header.png" width="560" alt="Inflora" style="display:block;width:100%;max-width:560px;height:auto;border:0;border-radius:20px 20px 0 0"></td></tr>
<tr><td style="height:22px"></td></tr>${logo}
${block("ar")}
<tr><td style="padding:0 36px 18px"><div style="border-top:1px solid #e5e2dc"></div></td></tr>
${block("en")}
</table>
<p style="margin:18px 0 0;font-family:'Segoe UI',Tahoma,Arial,sans-serif;font-size:12px;color:#8a8f8c">Inflora · Where Influence Grows · <a href="${SITE}" style="color:#8a8f8c">getinflora.com</a></p>
</td></tr></table></body></html>`;
}

/** Emails each chosen influencer about their new invitation. Never throws: a failed email must not undo the invitation. */
export async function sendInviteEmails(campaignId: string, influencerIds: string[]) {
  const key = process.env.RESEND_API_KEY;
  const db = getAdminClient();
  if (!key || !db || !influencerIds.length) return { sent: 0 };
  const { data: c } = await db.from("campaigns").select("id, title, reward_type, reward_details, deliverables, location_type, location_name, event_date, event_time, brands(name, logo_url)").eq("id", campaignId).single();
  if (!c) return { sent: 0 };
  const b = (Array.isArray(c.brands) ? c.brands[0] : c.brands) as { name: string; logo_url: string | null } | null;
  const camp: InviteCampaign = { ...c, brand: b?.name ?? "", logo: b?.logo_url ?? null } as InviteCampaign;
  const { data: people } = await db.from("profiles").select("id, email, full_name, blogger_profiles(display_name)").in("id", influencerIds);
  const mails = (people ?? []).filter((p) => p.email).map((p) => {
    const bp = (Array.isArray(p.blogger_profiles) ? p.blogger_profiles[0] : p.blogger_profiles) as { display_name?: string } | null;
    return {
      from: FROM, to: [p.email], reply_to: "inflora.kw@gmail.com",
      subject: `🎉 دعوة تعاون من ${camp.brand} · Collaboration invitation from ${camp.brand}`,
      html: inviteEmailHtml(camp, bp?.display_name || p.full_name || ""),
      text: `تم اختيارك لحملة «${camp.title}» من ${camp.brand}. شوف الدعوة وردّ عليها: ${SITE}/campaigns/${camp.id}`,
      tags: [{ name: "type", value: "campaign_invite" }],
    };
  });
  let sent = 0;
  for (let i = 0; i < mails.length; i += 100) {
    try {
      const res = await fetch("https://api.resend.com/emails/batch", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": `invites-${campaignId}-${i}-${influencerIds.length}-${new Date().toISOString().slice(0, 13)}` },
        body: JSON.stringify(mails.slice(i, i + 100)),
      });
      if (res.ok) sent += mails.slice(i, i + 100).length;
    } catch { /* keep going */ }
  }
  return { sent };
}
