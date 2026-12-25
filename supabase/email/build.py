"""Builds the Inflora auth email templates (Arabic + English) and prints the Supabase config JSON."""
import json, pathlib

LOGO = "https://getinflora.com/brand/email-header.png"
INK, SAND, STONE = "#1a2320", "#d9cebc", "#efede8"

T = {
  "confirmation": dict(
    subject="تأكيد بريدك الإلكتروني · Confirm your email | Inflora",
    ar_h="أهلاً بك في إنفلورا", ar_p="شكراً لتسجيلك. اضغط الزر لتأكيد بريدك الإلكتروني وتفعيل حسابك.", ar_b="تأكيد البريد الإلكتروني",
    en_h="Welcome to Inflora", en_p="Thanks for signing up. Press the button to confirm your email and activate your account.", en_b="Confirm email"),
  "recovery": dict(
    subject="إعادة تعيين كلمة المرور · Reset your password | Inflora",
    ar_h="إعادة تعيين كلمة المرور", ar_p="وصلنا طلب لإعادة تعيين كلمة المرور لحسابك. اضغط الزر لاختيار كلمة مرور جديدة.", ar_b="اختيار كلمة مرور جديدة",
    en_h="Reset your password", en_p="We received a request to reset your password. Press the button to choose a new one.", en_b="Choose a new password"),
  "email_change": dict(
    subject="تأكيد البريد الجديد · Confirm your new email | Inflora",
    ar_h="تأكيد البريد الإلكتروني الجديد", ar_p="طلبت تغيير بريد حسابك إلى {{ .NewEmail }}. اضغط الزر للتأكيد.", ar_b="تأكيد التغيير",
    en_h="Confirm your new email", en_p="You asked to change your account email to {{ .NewEmail }}. Press the button to confirm.", en_b="Confirm change"),
  "magic_link": dict(
    subject="رابط الدخول · Your sign-in link | Inflora",
    ar_h="رابط الدخول إلى حسابك", ar_p="اضغط الزر لتسجيل الدخول إلى إنفلورا. الرابط صالح لمرة واحدة فقط.", ar_b="تسجيل الدخول",
    en_h="Your sign-in link", en_p="Press the button to sign in to Inflora. The link works once.", en_b="Sign in"),
  "invite": dict(
    subject="تمت إضافتك كمشرف في إنفلورا · You've been added as an Inflora admin",
    ar_h="أهلاً بك في فريق إنفلورا", ar_p="تمت إضافتك كمشرف في لوحة إدارة إنفلورا. اضغط الزر لاختيار كلمة المرور الخاصة بك، وبعدها تقدر تدخل لوحة الإدارة.", ar_b="اختر كلمة المرور",
    en_h="Welcome to the Inflora team", en_p="You've been added as an admin on the Inflora admin portal. Press the button to choose your own password, then you can sign in to the portal.", en_b="Choose your password"),
}

# Links go to /auth/confirm with a token hash, which works in any browser or device.
BASE = "{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}"
LINKS = {
  "confirmation": BASE + "&type=signup&next=/dashboard",
  "recovery": BASE + "&type=recovery&next=/reset-password",
  "email_change": BASE + "&type=email_change&next=/dashboard",
  "magic_link": BASE + "&type=magiclink&next=/dashboard",
  "invite": BASE + "&type=invite&next=/reset-password",
}

def block(lang, h, p, b, link):
    d, align = ("rtl", "right") if lang == "ar" else ("ltr", "left")
    font = "'Alexandria','Segoe UI',Tahoma,Arial,sans-serif"
    return f'''<tr><td dir="{d}" style="padding:8px 40px 28px;text-align:{align};font-family:{font};color:{INK}">
<h1 style="margin:0 0 12px;font-size:22px;line-height:1.4;font-weight:800">{h}</h1>
<p style="margin:0 0 22px;font-size:15px;line-height:1.8;color:#4a524f">{p}</p>
<a href="{link}" style="display:inline-block;background:{INK};color:#ffffff;text-decoration:none;font-size:15px;font-weight:600;padding:13px 28px;border-radius:999px">{b}</a>
</td></tr>'''

def page(k, t):
    link = LINKS[k]
    return f'''<!DOCTYPE html><html lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Inflora</title></head>
<body style="margin:0;padding:0;background:{STONE}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:{STONE};padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:20px">
<tr><td align="center" bgcolor="#1a2320" style="background:#1a2320;border-radius:20px 20px 0 0;padding:0"><img src="{LOGO}" width="560" alt="Inflora" style="display:block;width:100%;max-width:560px;height:auto;border:0;border-radius:20px 20px 0 0"></td></tr>
<tr><td style="height:28px"></td></tr>
{block("ar", t["ar_h"], t["ar_p"], t["ar_b"], link)}
<tr><td style="padding:0 40px"><div style="border-top:1px solid #e5e2dc"></div></td></tr>
<tr><td style="height:20px"></td></tr>
{block("en", t["en_h"], t["en_p"], t["en_b"], link)}
<tr><td style="padding:0 40px 32px;font-family:'Segoe UI',Tahoma,Arial,sans-serif;font-size:12px;line-height:1.8;color:#8a8f8c;text-align:center">
<p style="margin:0" dir="rtl">إذا لم تطلب هذا البريد، تجاهله بأمان.</p>
<p style="margin:0">If you didn't ask for this email, you can safely ignore it.</p>
</td></tr></table>
<p style="margin:18px 0 0;font-family:'Segoe UI',Tahoma,Arial,sans-serif;font-size:12px;color:#8a8f8c">Inflora · Where Influence Grows · <a href="https://getinflora.com" style="color:#8a8f8c">getinflora.com</a></p>
</td></tr></table></body></html>'''

cfg = {}
for k, t in T.items():
    html = page(k, t)
    pathlib.Path(f"{k}.html").write_text(html)
    cfg[f"mailer_subjects_{k}"] = t["subject"]
    cfg[f"mailer_templates_{k}_content"] = html
print(json.dumps(cfg))
