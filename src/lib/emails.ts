import "server-only";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://getinflora.com";
const FROM = "Inflora <no-reply@getinflora.com>";
const REPLY_TO = "info@getinflora.com";
const INK = "#1a2320";

type Block = { h: string; p: string; button: string };

/** One branded email: Arabic first, then English, same layout as the sign-in emails. */
function layout(ar: Block, en: Block, link: string) {
  const block = (lang: "ar" | "en", b: Block) => {
    const [dir, align] = lang === "ar" ? ["rtl", "right"] : ["ltr", "left"];
    return `<tr><td dir="${dir}" style="padding:8px 40px 28px;text-align:${align};font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:${INK}">
<h1 style="margin:0 0 12px;font-size:22px;line-height:1.4;font-weight:800">${b.h}</h1>
<p style="margin:0 0 22px;font-size:15px;line-height:1.8;color:#4a524f">${b.p}</p>
<a href="${link}" style="display:inline-block;background:${INK};color:#ffffff;text-decoration:none;font-size:15px;font-weight:600;padding:13px 28px;border-radius:999px">${b.button}</a>
</td></tr>`;
  };
  return `<!DOCTYPE html><html lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#efede8">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#efede8;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:20px">
<tr><td align="center" bgcolor="#1a2320" style="background:#1a2320;border-radius:20px 20px 0 0;padding:0"><img src="${SITE}/brand/email-header.png" width="560" alt="Inflora" style="display:block;width:100%;max-width:560px;height:auto;border:0;border-radius:20px 20px 0 0"></td></tr>
<tr><td style="height:28px"></td></tr>
${block("ar", ar)}
<tr><td style="padding:0 40px 20px"><div style="border-top:1px solid #e5e2dc"></div></td></tr>
${block("en", en)}
</table>
<p style="margin:18px 0 0;font-family:'Segoe UI',Tahoma,Arial,sans-serif;font-size:12px;color:#8a8f8c">Inflora · Where Influence Grows · <a href="${SITE}" style="color:#8a8f8c">getinflora.com</a></p>
</td></tr></table></body></html>`;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Tells someone their account was approved. Never throws: a failed email must not undo the approval. */
export async function sendApprovedEmail(to: { id: string; email: string; name: string | null; role: string }) {
  const key = process.env.RESEND_API_KEY;
  if (!key || !to.email) return { sent: false, reason: "not configured" };
  const name = to.name ? esc(to.name.split(" ")[0]) : "";
  const business = to.role === "business";
  const ar: Block = business
    ? { h: `تم قبول حسابك${name ? ` يا ${name}` : ""} 🎉`, p: "راجع فريق إنفلورا حسابك ووافق عليه. تقدر الحين تنشئ أول حملة لك، تختار البلوقرز المناسبين، وترسل لهم الدعوات مباشرة.", button: "أنشئ أول حملة" }
    : { h: `تم قبول حسابك${name ? ` يا ${name}` : ""} 🎉`, p: "راجع فريق إنفلورا حسابك ووافق عليه. ملفك الحين ظاهر للبراندات، وراح توصلك دعوات الحملات المناسبة لاهتماماتك.", button: "افتح حسابك" };
  const en: Block = business
    ? { h: `Your account is approved${name ? `, ${name}` : ""} 🎉`, p: "The Inflora team has reviewed and approved your account. You can now create your first campaign, pick the right influencers and invite them straight away.", button: "Create your first campaign" }
    : { h: `Your account is approved${name ? `, ${name}` : ""} 🎉`, p: "The Inflora team has reviewed and approved your account. Brands can now see your profile, and you'll get invitations to campaigns that match your interests.", button: "Open your account" };
  const link = `${SITE}${business ? "/campaigns/new" : "/dashboard"}`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": `approved-${to.id}-${new Date().toISOString().slice(0, 13)}` },
      body: JSON.stringify({
        from: FROM, to: [to.email], reply_to: REPLY_TO,
        subject: "تم قبول حسابك في إنفلورا · Your Inflora account is approved",
        html: layout(ar, en, link),
        text: `${ar.h}\n${ar.p}\n\n${en.h}\n${en.p}\n\n${link}`,
        tags: [{ name: "type", value: "account_approved" }],
      }),
    });
    return { sent: res.ok, reason: res.ok ? undefined : `resend ${res.status}` };
  } catch (e) {
    return { sent: false, reason: (e as Error).message };
  }
}
