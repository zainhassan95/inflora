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

/** Tells the admins that someone just signed up. Never throws: a failed email must not break sign-up. */
export async function sendNewSignupEmail(to: string[], u: { id: string; role: string; name: string; email: string; phone: string; details: [string, string][] }) {
  const key = process.env.RESEND_API_KEY;
  if (!key || !to.length) return { sent: false };
  const business = u.role === "business";
  const kind = business ? "صاحب مشروع" : "بلوقر";
  const link = `${SITE}/admin/users/${u.id}`;
  const rows = ([["الاسم", u.name], ["النوع", kind], ["الإيميل", u.email], ["الهاتف", u.phone], ...u.details] as [string, string][])
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:6px 0;color:#8a8f8c;width:110px;vertical-align:top">${k}</td><td style="padding:6px 0;font-weight:600" dir="auto">${esc(v)}</td></tr>`).join("");
  const html = `<!DOCTYPE html><html lang="ar"><head><meta charset="utf-8"></head><body style="margin:0;background:#efede8">
<table role="presentation" width="100%" style="background:#efede8;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:520px;background:#fff;border-radius:18px"><tr><td dir="rtl" style="padding:28px 32px;font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:${INK};text-align:right">
<h1 style="margin:0 0 6px;font-size:20px">${business ? "🏢" : "⭐"} تسجيل جديد: ${kind}</h1>
<p style="margin:0 0 16px;color:#4a524f;font-size:14px">حساب جديد بانتظار مراجعتك في إنفلورا.</p>
<table role="presentation" width="100%" style="font-size:14px;border-top:1px solid #e5e2dc;border-bottom:1px solid #e5e2dc;margin-bottom:20px">${rows}</table>
<a href="${link}" style="display:inline-block;background:${INK};color:#fff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 24px;border-radius:999px">افتح الحساب في لوحة التحكم</a>
</td></tr></table></td></tr></table></body></html>`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": `signup-${u.id}` },
      body: JSON.stringify({
        from: FROM, to, reply_to: u.email,
        subject: `تسجيل جديد · ${kind}: ${u.name || u.email}`,
        html, text: `تسجيل جديد (${kind})\n${u.name}\n${u.email}\n${u.phone}\n\n${link}`,
        tags: [{ name: "type", value: "admin_new_signup" }],
      }),
    });
    return { sent: res.ok };
  } catch {
    return { sent: false };
  }
}

/** Tells the Inflora inbox that a campaign is waiting for review. */
export async function sendCampaignReviewEmail(c: { id: string; title: string; brand: string; owner: string; phone: string; count: number }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { sent: false };
  const link = `${SITE}/admin/campaigns/${c.id}`;
  const rows = ([["الحملة", c.title], ["البراند", c.brand], ["صاحب المشروع", c.owner], ["الهاتف", c.phone], ["عدد البلوقرز", String(c.count)]] as [string, string][])
    .filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:6px 0;color:#8a8f8c;width:120px">${k}</td><td style="padding:6px 0;font-weight:600" dir="auto">${esc(v)}</td></tr>`).join("");
  const html = `<!DOCTYPE html><html lang="ar"><head><meta charset="utf-8"></head><body style="margin:0;background:#efede8"><table role="presentation" width="100%" style="background:#efede8;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:520px;background:#fff;border-radius:18px"><tr><td dir="rtl" style="padding:28px 32px;font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:${INK};text-align:right">
<h1 style="margin:0 0 6px;font-size:20px">📣 حملة جديدة بانتظار موافقتك</h1>
<p style="margin:0 0 16px;color:#4a524f;font-size:14px">الدعوات ما راح توصل للبلوقرز إلا بعد ما توافق على الحملة.</p>
<table role="presentation" width="100%" style="font-size:14px;border-top:1px solid #e5e2dc;border-bottom:1px solid #e5e2dc;margin-bottom:20px">${rows}</table>
<a href="${link}" style="display:inline-block;background:${INK};color:#fff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 24px;border-radius:999px">راجع الحملة</a>
</td></tr></table></td></tr></table></body></html>`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": `campaign-review-${c.id}` },
      body: JSON.stringify({ from: FROM, to: ["inflora.kw@gmail.com"], subject: `حملة بانتظار الموافقة: ${c.title}`, html, text: `حملة بانتظار الموافقة: ${c.title}\n${c.brand}\n${link}`, tags: [{ name: "type", value: "admin_campaign_review" }] }),
    });
    return { sent: res.ok };
  } catch {
    return { sent: false };
  }
}
