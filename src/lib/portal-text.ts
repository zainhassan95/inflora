/** Texts for the back office (Arabic and English). */
const ar = {
  portal: "لوحة الإدارة", signInTitle: "دخول لوحة الإدارة", signInSub: "للمالك وفريق العمل فقط", email: "البريد الإلكتروني", password: "كلمة المرور",
  signIn: "دخول", forgot: "نسيت كلمة المرور؟", noAccess: "هذا الحساب ليس لديه صلاحية دخول لوحة الإدارة.", wrong: "البريد أو كلمة المرور غير صحيحة.", backToSite: "العودة للموقع",
  dashboard: "الرئيسية", review: "مراجعة الحسابات", influencers: "البلوقرز", businesses: "أصحاب البراندات", campaigns: "الحملات", analytics: "التحليلات",
  staff: "المشرفون", theme: "الثيم والتصميم", content: "الصور والأسعار", database: "قاعدة البيانات", tracking: "السوشيال والتتبع", settings: "إعدادات الموقع", log: "سجل النشاط", notifications: "الإشعارات",
  search: "ابحث عن حساب أو براند أو حملة…", viewSite: "عرض الموقع", signOut: "تسجيل الخروج", super: "مشرف عام (كل الصلاحيات)", staffLevel: "مشرف (مراجعة وإدارة)",
  superOnly: "هذه الصفحة للمالك فقط.", menu: "القائمة",
  // dashboard
  welcome: "أهلاً {name}", welcomeSub: "نظرة سريعة على Inflora اليوم.", kInf: "بلوقرز معتمدون", kBiz: "أصحاب براندات معتمدون", kPending: "بانتظار المراجعة",
  kCampaigns: "حملات نشطة", kInvites: "دعوات مرسلة", kRate: "نسبة القبول", kReach: "إجمالي المتابعين", newSignups: "التسجيلات الجديدة أسبوعياً",
  newCampaigns: "الحملات الجديدة أسبوعياً", pendingList: "حسابات تنتظر موافقتك", nonePending: "لا توجد حسابات بانتظار المراجعة.", recent: "آخر النشاطات",
  noActivity: "لا يوجد نشاط بعد.", seeAll: "عرض الكل", signups: "تسجيل", campaignsUnit: "حملة",
  // accounts
  addAccount: "إضافة حساب", addAccountTitle: "إضافة بلوقر أو صاحب براند", addAccountSub: "يُنشأ الحساب معتمداً مباشرة، ويمكن لصاحبه الدخول بالبريد وكلمة المرور التي تكتبها.",
  accountType: "نوع الحساب", influencer: "بلوقر", business: "صاحب براند", fullName: "الاسم الكامل", phone: "رقم الهاتف", company: "اسم الشركة / البراند",
  area: "المنطقة", interests: "الاهتمامات", create: "إنشاء الحساب", created: "تم إنشاء الحساب.", minPassword: "كلمة المرور ٨ أحرف على الأقل",
  // staff
  staffTitle: "المشرفون", staffSub: "أضف مشرفين يدخلون لوحة الإدارة. المشرف يراجع الحسابات ويدير البلوقرز والبراندات والحملات، والمشرف العام فقط يدير المشرفين والإعدادات والتتبع وقاعدة البيانات.",
  addStaff: "إضافة مشرف", level: "الصلاحية", name: "الاسم", joined: "تاريخ الإضافة", actions: "إجراءات", you: "أنت", remove: "إزالة",
  removeConfirm: "إزالة هذا المشرف؟", makeSuper: "جعله مشرفاً عاماً", makeStaff: "جعله مشرفاً عادياً", staffAdded: "تمت إضافة المشرف وأرسلنا له بريداً ليختار كلمة المرور الخاصة به.", inviteResent: "أرسلنا رابط اختيار كلمة المرور مرة أخرى.", resendInvite: "إعادة إرسال رابط كلمة المرور", inviteHint: "سيصله بريد من إنفلورا فيه زر لاختيار كلمة المرور الخاصة به، ثم يدخل من:",
  loginLink: "رابط الدخول",
  // database
  dbTitle: "قاعدة البيانات", dbSub: "تصفّح جداول Inflora وحمّل أي جدول كملف CSV يفتح في Excel.", rows: "صف", exportCsv: "تحميل CSV",
  openSupabase: "فتح لوحة Supabase الكاملة", showing: "يعرض أول {n} صف", table: "الجدول", empty: "الجدول فارغ.",
  // tracking
  trTitle: "السوشيال ميديا والتتبع", trSub: "حسابات Inflora على السوشيال، وأكواد البكسل والتوكنات لتتبع التسجيلات والحملات في إعلاناتك.",
  socialTitle: "حسابات السوشيال ميديا", socialSub: "تظهر في أسفل كل صفحة. اكتب اسم الحساب أو الرابط كاملاً.",
  pixelsTitle: "أكواد البكسل (Pixel IDs)", pixelsSub: "تُضاف إلى صفحات الموقع العامة لتسجيل الزيارات (لا تُضاف للوحة الإدارة).",
  tokensTitle: "توكنات الـ API (للتتبع من السيرفر)", tokensSub: "تُحفظ بشكل سري ولا تظهر لأي زائر. تُستخدم لإرسال التسجيلات والحملات الجديدة مباشرة من السيرفر، وهو أدق من البكسل وحده.",
  saved: "محفوظ ••••{last}", notSaved: "غير محفوظ", keepHint: "اتركه فارغاً للإبقاء على القيمة المحفوظة", removeToken: "حذف",
  eventsTitle: "ما الذي يتم تتبعه", eventPage: "زيارة صفحة: كل صفحات الموقع العامة (من البكسل)", eventSignup: "تسجيل جديد (بلوقر أو صاحب براند): من السيرفر",
  eventCampaign: "إنشاء حملة جديدة: من السيرفر", testTitle: "إرسال حدث تجريبي", testSub: "يرسل حدثاً تجريبياً لكل منصة محفوظ لها كود وتوكن، ويعرض النتيجة. ضع Test event code من Meta أو TikTok لتراه في أداة Test Events.",
  testCode: "Test event code (اختياري)", sendTest: "إرسال حدث تجريبي", testNone: "لا توجد منصة مكتملة (تحتاج كود البكسل والتوكن معاً).", ok: "تم", failed: "فشل",
  save: "حفظ", savedMsg: "تم الحفظ.",
};
type Keys = keyof typeof ar;
const en: Record<Keys, string> = {
  portal: "Admin portal", signInTitle: "Admin sign-in", signInSub: "For the owner and staff only", email: "Email", password: "Password",
  signIn: "Sign in", forgot: "Forgot password?", noAccess: "This account doesn't have access to the admin portal.", wrong: "Wrong email or password.", backToSite: "Back to the website",
  dashboard: "Dashboard", review: "Account review", influencers: "Influencers", businesses: "Brand owners", campaigns: "Campaigns", analytics: "Analytics",
  staff: "Admins", theme: "Theme", content: "Images & prices", database: "Database", tracking: "Social & tracking", settings: "Site settings", log: "Activity log", notifications: "Notifications",
  search: "Search accounts, brands or campaigns…", viewSite: "View website", signOut: "Sign out", super: "Super admin (full access)", staffLevel: "Admin (review & manage)",
  superOnly: "This page is for the owner only.", menu: "Menu",
  welcome: "Hello {name}", welcomeSub: "A quick look at Inflora today.", kInf: "Approved influencers", kBiz: "Approved brand owners", kPending: "Waiting for review",
  kCampaigns: "Active campaigns", kInvites: "Invitations sent", kRate: "Acceptance rate", kReach: "Total followers", newSignups: "New sign-ups per week",
  newCampaigns: "New campaigns per week", pendingList: "Accounts waiting for you", nonePending: "No accounts are waiting for review.", recent: "Recent activity",
  noActivity: "No activity yet.", seeAll: "See all", signups: "sign-ups", campaignsUnit: "campaigns",
  addAccount: "Add account", addAccountTitle: "Add an influencer or brand owner", addAccountSub: "The account is created already approved, and its owner signs in with the email and password you set.",
  accountType: "Account type", influencer: "Influencer", business: "Brand owner", fullName: "Full name", phone: "Phone", company: "Company / brand name",
  area: "Area", interests: "Interests", create: "Create account", created: "Account created.", minPassword: "Password must be at least 8 characters",
  staffTitle: "Admins", staffSub: "Add admins who can sign in to the admin portal. Admins review accounts and manage influencers, brands and campaigns; only super admins manage admins, settings, tracking and the database.",
  addStaff: "Add admin", level: "Access", name: "Name", joined: "Added", actions: "Actions", you: "You", remove: "Remove",
  removeConfirm: "Remove this admin?", makeSuper: "Make super admin", makeStaff: "Make regular admin", staffAdded: "Admin added. We emailed them a link to choose their own password.", inviteResent: "We sent the password link again.", resendInvite: "Resend password link", inviteHint: "They'll get an email from Inflora with a button to choose their own password, then sign in at:",
  loginLink: "Sign-in link",
  dbTitle: "Database", dbSub: "Browse Inflora's tables and download any table as a CSV file that opens in Excel.", rows: "rows", exportCsv: "Download CSV",
  openSupabase: "Open the full Supabase dashboard", showing: "Showing the first {n} rows", table: "Table", empty: "This table is empty.",
  trTitle: "Social media & tracking", trSub: "Inflora's social accounts, plus pixel IDs and API tokens to track sign-ups and campaigns in your ads.",
  socialTitle: "Social media accounts", socialSub: "Shown at the bottom of every page. Type the account name or the full link.",
  pixelsTitle: "Pixel IDs", pixelsSub: "Added to the public website's pages to record visits (not added to the admin portal).",
  tokensTitle: "API tokens (server-side tracking)", tokensSub: "Stored privately and never shown to visitors. Used to send new sign-ups and campaigns straight from the server, which is more accurate than the pixel alone.",
  saved: "Saved ••••{last}", notSaved: "Not saved", keepHint: "Leave empty to keep the saved value", removeToken: "Remove",
  eventsTitle: "What is tracked", eventPage: "Page view: every public page (from the pixel)", eventSignup: "New sign-up (influencer or brand owner): from the server",
  eventCampaign: "New campaign created: from the server", testTitle: "Send a test event", testSub: "Sends a test event to every platform that has both an ID and a token saved, and shows the result. Add a Test event code from Meta or TikTok to see it in their Test Events tool.",
  testCode: "Test event code (optional)", sendTest: "Send test event", testNone: "No platform is complete yet (it needs both the pixel ID and the token).", ok: "OK", failed: "Failed",
  save: "Save", savedMsg: "Saved.",
};
export type PT = (k: Keys, vars?: Record<string, string | number>) => string;
export function portalText(lang: string): PT {
  const d = lang === "en" ? en : ar;
  return (k, vars) => Object.entries(vars ?? {}).reduce((s, [a, b]) => s.replaceAll(`{${a}}`, String(b)), d[k] ?? k);
}
