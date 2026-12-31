/** The automatic answers in the "Talk to us" chat, written from the questions people actually send. */
export type Faq = { id: string; q: { ar: string; en: string }; a: { ar: string; en: string }; words: string[] };

export const FAQS: Faq[] = [
  {
    id: "register",
    q: { ar: "كيف أسجل كبلوقر؟", en: "How do I sign up as an influencer?" },
    a: {
      ar: "التسجيل سهل ومجاني 🌱\n١. افتح getinflora.com/signup واختر «بلوقر»\n٢. اكتب اسمك ورقم هاتفك (٨ أرقام) وإيميلك، وحط صورتك وحساب واحد على الأقل (اسم الحساب بس) واختر اهتماماتك\n٣. بيوصلك إيميل تفعيل، اضغط الرابط اللي فيه\n٤. فريقنا يراجع حسابك، وأول ما نوافق يوصلك إيميل ✅",
      en: "Signing up is easy and free 🌱\n1. Open getinflora.com/signup and choose “Influencer”\n2. Enter your name, 8-digit phone and email, add your photo, at least one account (just the username) and your interests\n3. You'll get a confirmation email: click the link in it\n4. Our team reviews your account and emails you once it's approved ✅",
    },
    words: ["اسجل", "سجل", "تسجيل", "اشترك", "انضم", "انضمام", "حساب جديد", "register", "sign up", "signup", "join", "تعاون", "معاكم البلوقر", "معتكم البلوقر", "انا بلوقر", "حسابنا", "اعرفكم", "حابين اسوي", "اسوي لكم تغطيه"],
  },
  {
    id: "no_email",
    q: { ar: "ما وصلني إيميل التفعيل", en: "I didn't get the confirmation email" },
    a: {
      ar: "١. شيّك على مجلد الرسائل غير المرغوب فيها (Junk / Spam)\n٢. تأكد إن الإيميل مكتوب صح (مثلاً gmail.com مو gmail.con)\n٣. من صفحة تسجيل الدخول اضغط «أرسل الإيميل مرة ثانية»\nولو ما وصلك بعدها، اكتب لنا إيميلك هنا ونفعّل حسابك 🙏",
      en: "1. Check your Junk / Spam folder\n2. Make sure the email is spelled right (e.g. gmail.com, not gmail.con)\n3. On the sign-in page, press “Send the email again”\nIf it still doesn't arrive, write your email here and we'll activate your account 🙏",
    },
    words: ["ايميل التفعيل", "تفعيل", "رسالة تفعيل", "ماوصل", "ما وصل", "ما وصلني", "ماوصلني", "confirmation", "confirm", "conformation", "sending confirmation", "activation", "verify", "سويت حساب", "فتحت الحساب", "مادري اذا صار", "مادري اذ صح"],
  },
  {
    id: "login",
    q: { ar: "ما أقدر أسجل دخول / كلمة السر غلط", en: "I can't sign in / wrong password" },
    a: {
      ar: "• تأكد إنك فعّلت إيميلك من الرابط اللي وصلك\n• تأكد إن الإيميل مكتوب بنفس طريقة التسجيل\n• لو نسيت كلمة السر: getinflora.com/forgot-password وبيوصلك رابط تغيّرها\n• لو يطلع لك خطأ، صوّر الشاشة وأرسلها لنا هنا 📎",
      en: "• Make sure you confirmed your email from the link we sent\n• Type the email exactly as you signed up\n• Forgot your password? getinflora.com/forgot-password sends you a reset link\n• If you see an error, send us a screenshot here 📎",
    },
    words: ["كلمة السر", "كلمت السر", "باسورد", "الرقم السري", "password", "login", "log in", "sign in", "تسجيل الدخول", "ادخل", "دخول", "يقولون لي غلط", "ما يفتح", "مايفتح", "موراضي", "مو راضي", "error", "خطا", "خطأ"],
  },
  {
    id: "invites",
    q: { ar: "متى توصلني دعوات الحملات؟", en: "When will I get campaign invitations?" },
    a: {
      ar: "بعد ما نوافق على حسابك، أي براند يسوي حملة تناسب اهتماماتك يقدر يختارك 🎯\nالدعوة توصلك على الإيميل وفي إشعارات حسابك، وتقدر تقبلها أو ترفضها.\nما في موعد ثابت، فخلك منتبه لإيميلك وحدّث اهتماماتك عشان توصلك دعوات أكثر.",
      en: "Once your account is approved, any brand whose campaign matches your interests can choose you 🎯\nInvitations arrive by email and in your account notifications, and you can accept or decline.\nThere's no fixed date, so keep an eye on your email and keep your interests up to date.",
    },
    words: ["دعوات", "دعوه", "الدعوات", "حمله", "حملات", "متى", "invite", "invitation", "campaign"],
  },
  {
    id: "how",
    q: { ar: "كيف تشتغل المنصة؟ وشنو المقابل؟", en: "How does it work? What do I get?" },
    a: {
      ar: "إنفلورا تربط البراندات في الكويت بالبلوقرز 🤝\nالبراند يسوي حملة ويختار البلوقرز المناسبين، وكل بلوقر توصله دعوة فيها التفاصيل والمقابل (قسيمة، هدية، منتج، تجربة…) اللي يقدّمه البراند نفسه.\nإذا قبلت، تسوي المحتوى المطلوب في الموعد وترفعه في حسابك. التسجيل للبلوقر مجاني.",
      en: "Inflora connects brands in Kuwait with influencers 🤝\nA brand creates a campaign and picks influencers; each one gets an invitation with the details and the reward (voucher, gift, product, experience…), which the brand provides.\nIf you accept, you create the content on the agreed date and upload it in your account. Signing up is free for influencers.",
    },
    words: ["كيف تشتغل", "طريقة", "الطريقه", "المقابل", "مقابل", "فلوس", "مبلغ", "دفع", "رسمي", "how it works", "how does", "reward", "paid", "pay"],
  },
  {
    id: "business",
    q: { ar: "أنا صاحب مشروع، كيف أنشر حملة؟", en: "I'm a business: how do I launch a campaign?" },
    a: {
      ar: "١. سجّل كـ«صاحب مشروع» من getinflora.com/signup وأضف البراند\n٢. من «حملة جديدة» اختر الباقة واكتب تفاصيل الحملة والمقابل اللي بتقدّمه للبلوقرز\n٣. اختر البلوقرز بنفس عدد الباقة واضغط «إرسال الحملة للمراجعة»\n٤. فريقنا يراجعها، وأول ما نوافق توصل الدعوات للبلوقرز مباشرة 🚀",
      en: "1. Sign up as a “Business” at getinflora.com/signup and add your brand\n2. In “New campaign”, choose a package, write the details and the reward you'll give influencers\n3. Pick exactly the package's number of influencers and press “Send campaign for review”\n4. Our team reviews it, and once approved the invitations go out straight away 🚀",
    },
    words: ["انشر الحمله", "انشر حمله", "صاحب مشروع", "مشروع", "براند", "انشر", "نشر", "اعلان", "باقه", "باقات", "business", "brand", "advertise", "package"],
  },
  {
    id: "edit",
    q: { ar: "أبي أعدّل معلوماتي (الرقم، الصورة، المتابعين)", en: "I want to edit my info (phone, photo, followers)" },
    a: {
      ar: "سجّل دخول، وافتح «تعديل الملف» من getinflora.com/onboarding/blogger، عدّل اللي تبيه واضغط «حفظ» ✅\nعدد المتابعين اكتبه رقم كامل: مثلاً 41.9K تكتبها 41900، و13.5K تكتبها 13500.",
      en: "Sign in, open “Edit profile” at getinflora.com/onboarding/blogger, change what you need and press “Save” ✅\nWrite followers as a full number: 41.9K is 41900, 13.5K is 13500.",
    },
    words: ["اعدل", "تعديل", "عدل", "رقمي", "رقم التلفون", "رقم الهاتف", "الصوره", "صورتي", "متابعين", "متابعيني", "followers", "edit", "change", "update", "حساباتي"],
  },
];

const GREETINGS = ["مرحبا", "السلام عليكم", "سلام", "هلا", "اهلا", "مساء الخير", "صباح الخير", "hi", "hello", "hey", "معاكم", "معكم"];

/** Simple Arabic/English normalising so "أسجل", "اسجل" and "إسجل" match the same word. */
export function norm(s: string) {
  return s.toLowerCase().replace(/[\u064B-\u065F\u0670]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ـ/g, "").replace(/\s+/g, " ").trim();
}

/** The best matching question, "greeting" for a plain hello, or null when nothing fits. */
export function matchFaq(text: string): Faq | "greeting" | null {
  const t = norm(text);
  if (!t) return null;
  let best: Faq | null = null, score = 0;
  for (const f of FAQS) {
    const s = f.words.reduce((n, w) => n + (t.includes(norm(w)) ? norm(w).length : 0), 0);
    if (s > score) { best = f; score = s; }
  }
  if (best) return best;
  const left = GREETINGS.reduce((x, g) => x.replace(norm(g), ""), t).replace(/[^\p{L}\p{N}]/gu, "");
  return left.length <= 3 ? "greeting" : null;
}
