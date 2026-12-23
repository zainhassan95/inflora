import type { Lang } from "./i18n";

type Item = { icon: string; title: string; text: string };

export type HomeContent = {
  heroEyebrow: string;
  heroTitle: string;
  heroText: string;
  ctaBusiness: string;
  ctaCreator: string;
  heroNote: string;
  mock: { title: string; meta: string; applied: string; selected: string; reward: string; status: string; names: string[] };
  trust: string[];
  problemEyebrow: string;
  problemTitle: string;
  problems: { before: string; after: string }[];
  beforeLabel: string;
  afterLabel: string;
  bizEyebrow: string;
  bizTitle: string;
  bizText: string;
  bizItems: Item[];
  creatorEyebrow: string;
  creatorTitle: string;
  creatorText: string;
  creatorItems: Item[];
  howEyebrow: string;
  howTitle: string;
  howBizLabel: string;
  howCreatorLabel: string;
  howBiz: string[];
  howCreator: string[];
  typesEyebrow: string;
  typesTitle: string;
  types: { title: string; text: string }[];
  whyEyebrow: string;
  whyTitle: string;
  whyItems: Item[];
  exampleEyebrow: string;
  exampleTitle: string;
  exampleText: string;
  exampleRows: [string, string][];
  exampleTotal: [string, string];
  exampleNote: string;
  faqEyebrow: string;
  faqTitle: string;
  faq: { q: string; a: string }[];
  finalTitle: string;
  finalText: string;
};

const en: HomeContent = {
  heroEyebrow: "Micro-influencer campaigns · Kuwait",
  heroTitle: "Where Influence Grows",
  heroText:
    "Inflora connects brands with the right content creators in Kuwait. Choose an interest, pick the creators you want one by one, and they get your invitation instantly. No more messaging people one by one.",
  ctaBusiness: "Launch a campaign",
  ctaCreator: "Join as a creator",
  heroNote: "Arabic and English · Built for Kuwait, ready for the Gulf",
  mock: {
    title: "Café opening · Salmiya",
    meta: "Food & lifestyle · 5K–50K followers · 3 stories",
    applied: "Applied",
    selected: "Selected",
    reward: "Reward",
    status: "Choosing creators",
    names: ["Noor", "Sara", "Fahad", "Dana", "Ali"],
  },
  trust: ["Creators reviewed by our team", "Simple packages, clear prices", "Vouchers, gifts, products or free experiences", "One dashboard from brief to results"],
  problemEyebrow: "Why Inflora",
  problemTitle: "Influencer marketing shouldn't take fifty DMs",
  beforeLabel: "Without Inflora",
  afterLabel: "With Inflora",
  problems: [
    { before: "Searching Instagram for creators and messaging each one", after: "A ready list of reviewed creators, filtered by interest" },
    { before: "Prices unclear until you ask", after: "Simple packages with one clear price" },
    { before: "Chasing replies in DMs", after: "Every accept or decline appears live in your dashboard" },
    { before: "Explaining the brief again to every creator", after: "One brief with your photos and files, sent to everyone" },
    { before: "No idea how a campaign performed", after: "Analytics for every campaign: answers, reach and value" },
  ],
  bizEyebrow: "For businesses",
  bizTitle: "Everything you need to run creator campaigns",
  bizText: "Restaurants, cafés, perfume, beauty, fashion, clinics, shops: if you want people talking about your brand, Inflora makes it simple.",
  bizItems: [
    { icon: "brief", title: "Create a campaign in minutes", text: "Set the niche, platform, follower range, content type, dates, location and what you offer in return." },
    { icon: "match", title: "Filter by interest", text: "Choose the interests that fit your brand and see only the creators who match them." },
    { icon: "people", title: "Compare and choose", text: "See every creator's profile, followers, interests and area side by side. Pick the ones you want, one by one." },
    { icon: "bell", title: "Instant invitations", text: "Each creator you pick gets a notification with your brand name, brief, date, place and reward." },
    { icon: "check", title: "Live answers", text: "Your dashboard updates the moment a creator accepts or declines. No refreshing, no waiting." },
    { icon: "star", title: "Campaign analytics", text: "See acceptance rates, response times, total reach and the value of rewards for every campaign." },
  ],
  creatorEyebrow: "For creators",
  creatorTitle: "Get discovered by brands that fit you",
  creatorText: "Whether you have 3,000 followers or 80,000, your audience trusts you. Inflora brings brands to you.",
  creatorItems: [
    { icon: "profile", title: "A professional profile", text: "Show your accounts, interests and audience in one page that brands can trust." },
    { icon: "bell", title: "Campaigns come to you", text: "Get notified when a campaign matches your niche, audience and location. No more chasing brands." },
    { icon: "tap", title: "Accept in one tap", text: "Read the brief, the reward and the dates, then accept or decline. You decide what you take on." },
    { icon: "gift", title: "Vouchers, gifts and experiences", text: "Every invitation says exactly what you get: a voucher, a gift card, a product, or a free experience." },
    { icon: "wallet", title: "Know before you accept", text: "See the brief, the date, the place and the reward before you accept or decline." },
    { icon: "star", title: "Reviewed and trusted", text: "Every profile is approved by our team, so brands know they can count on you." },
  ],
  howEyebrow: "How it works",
  howTitle: "From brief to results in four steps",
  howBizLabel: "If you're a business",
  howCreatorLabel: "If you're a creator",
  howBiz: [
    "Create your campaign: what, where, when, and what you offer",
    "Choose an interest and pick the creators you want",
    "Each creator gets your invitation and accepts or declines",
    "Watch the answers arrive live and track your results",
  ],
  howCreator: [
    "Sign up and complete your profile",
    "Our team reviews and approves your account",
    "Get invitations from brands that match your interests",
    "Accept, create the content, and enjoy your reward",
  ],
  typesEyebrow: "Campaign types",
  typesTitle: "Any campaign, any reward",
  types: [
    { title: "Vouchers & gift cards", text: "Give creators a voucher or gift card to spend with you." },
    { title: "Gifts & products", text: "Send products in exchange for honest content." },
    { title: "Free experiences", text: "Invite creators to dine, stay or try a service." },
    { title: "Openings & events", text: "Fill your launch with creators covering it live." },
    { title: "UGC content", text: "Get content for your own ads and pages." },
    { title: "Field coverage", text: "Creators visit your location and share it." },
  ],
  whyEyebrow: "Why micro-influencers",
  whyTitle: "Smaller audiences, bigger trust",
  whyItems: [
    { icon: "heart", title: "Higher engagement", text: "Micro-influencers usually get more comments and saves per follower than big accounts." },
    { icon: "people", title: "Real local reach", text: "Their followers live where your customers are, in Kuwait and the Gulf." },
    { icon: "coins", title: "Budget that goes further", text: "Twenty trusted voices often cost less than one celebrity post, and reach more people." },
  ],
  exampleEyebrow: "Example",
  exampleTitle: "A café opening with the 50 package",
  exampleText:
    "A café buys the 50-influencer package, writes one brief, attaches its menu photos, picks food and lifestyle creators in Salmiya, and gives each a 10 KD voucher. Creators accept from their phone, and the café watches the answers arrive live.",
  exampleRows: [
    ["Package: 50 influencers", "250 KD"],
    ["Price per influencer", "5 KD"],
    ["Reward to each creator", "10 KD voucher from the café"],
  ],
  exampleTotal: ["You pay Inflora", "250 KD"],
  exampleNote: "The voucher is given by the café itself. Example for illustration.",
  faqEyebrow: "FAQ",
  faqTitle: "Questions we hear often",
  faq: [
    { q: "Who can join as a creator?", a: "Anyone creating content on Instagram, TikTok or Snapchat. Every account is reviewed by our team before brands can invite it." },
    { q: "How much does it cost?", a: "Businesses choose a package by number of influencers: 50 for 250 KD, 100 for 400 KD, 150 for 550 KD or 200 for 700 KD. Creators join for free." },
    { q: "Do I have to contact every creator?", a: "No. You choose creators from the list, and each one gets a notification to accept or decline. You see every answer live in your dashboard." },
    { q: "Do I pay the creators?", a: "Yes. Creators aren't paid in cash: every campaign says what they get, such as a voucher, a gift card, a product or a free experience." },
    { q: "Can I manage more than one brand?", a: "Yes. One business account can add and manage several brands." },
    { q: "Is it only for Kuwait?", a: "We're starting in Kuwait and plan to grow across the Gulf." },
  ],
  finalTitle: "Ready to grow your influence?",
  finalText: "Create your free account in a minute.",
};

const ar: HomeContent = {
  heroEyebrow: "حملات المايكرو إنفلونسرز · الكويت",
  heroTitle: "حيث ينمو التأثير",
  heroText:
    "إنفلورا تربط البراندات بصنّاع المحتوى المناسبين في الكويت. اختر الاهتمام، واختر البلوقرز الذين تريدهم واحداً واحداً، وتصلهم دعوتك فوراً. بدون مراسلة كل شخص على حدة.",
  ctaBusiness: "أطلق حملتك",
  ctaCreator: "انضم كصانع محتوى",
  heroNote: "عربي وإنجليزي · مصممة للكويت وجاهزة للخليج",
  mock: {
    title: "افتتاح كافيه · السالمية",
    meta: "مطاعم ولايف ستايل · ٥ آلاف – ٥٠ ألف متابع · ٣ ستوريات",
    applied: "تقدّم",
    selected: "تم اختيارهم",
    reward: "المقابل",
    status: "اختيار البلوقرز",
    names: ["نور", "سارة", "فهد", "دانة", "علي"],
  },
  trust: ["حسابات يراجعها فريقنا", "باقات بسيطة بأسعار واضحة", "قسائم أو هدايا أو منتجات أو تجارب مجانية", "لوحة واحدة من البريف حتى النتائج"],
  problemEyebrow: "لماذا إنفلورا",
  problemTitle: "التسويق مع المؤثرين لا يحتاج خمسين رسالة",
  beforeLabel: "بدون إنفلورا",
  afterLabel: "مع إنفلورا",
  problems: [
    { before: "البحث في إنستغرام عن البلوقرز ومراسلة كل واحد", after: "قائمة جاهزة من بلوقرز تمت مراجعتهم، مصنّفة حسب الاهتمام" },
    { before: "الأسعار غير واضحة حتى تسأل", after: "باقات بسيطة بسعر واضح" },
    { before: "ملاحقة الردود في الرسائل", after: "كل قبول أو رفض يظهر مباشرة في لوحتك" },
    { before: "شرح البريف من جديد لكل بلوقر", after: "بريف واحد مع صورك وملفاتك يصل للجميع" },
    { before: "لا تعرف كيف كانت نتيجة حملتك", after: "تحليلات لكل حملة: الردود والوصول والقيمة" },
  ],
  bizEyebrow: "للمشاريع",
  bizTitle: "كل ما تحتاجه لإدارة حملات صنّاع المحتوى",
  bizText: "مطاعم، كافيهات، عطور، تجميل، أزياء، عيادات، محلات: إذا تريد الناس تتكلم عن براندك، إنفلورا تسهّل عليك.",
  bizItems: [
    { icon: "brief", title: "أنشئ حملتك في دقائق", text: "حدد التخصص والمنصة وعدد المتابعين ونوع المحتوى والتاريخ والموقع والمقابل." },
    { icon: "match", title: "فلترة حسب الاهتمام", text: "اختر الاهتمامات التي تناسب براندك، وشاهد فقط البلوقرز المطابقين لها." },
    { icon: "people", title: "قارن واختر", text: "شاهد ملف كل بلوقر ومتابعيه واهتماماته ومنطقته، واختر من تريد واحداً واحداً." },
    { icon: "bell", title: "دعوات فورية", text: "كل بلوقر تختاره يصله إشعار باسم براندك والبريف والموعد والمكان والمقابل." },
    { icon: "check", title: "ردود مباشرة", text: "لوحتك تتحدث لحظة قبول البلوقر أو رفضه، بدون تحديث الصفحة أو انتظار." },
    { icon: "star", title: "تحليلات الحملات", text: "اعرف نسبة القبول وسرعة الرد وإجمالي الوصول وقيمة المقابل لكل حملة." },
  ],
  creatorEyebrow: "لصنّاع المحتوى",
  creatorTitle: "البراندات المناسبة لك تجدك",
  creatorText: "سواء عندك ٣ آلاف متابع أو ٨٠ ألف، جمهورك يثق فيك. إنفلورا توصّل البراندات لك.",
  creatorItems: [
    { icon: "profile", title: "بروفايل احترافي", text: "اعرض حساباتك واهتماماتك وجمهورك في صفحة واحدة تثق فيها البراندات." },
    { icon: "bell", title: "الحملات توصلك", text: "يصلك إشعار عندما تناسب حملة تخصصك وجمهورك وموقعك. لا داعي لملاحقة البراندات." },
    { icon: "tap", title: "اقبل بضغطة", text: "اقرأ البريف والمقابل والمواعيد، ثم اقبل أو ارفض. القرار لك." },
    { icon: "gift", title: "قسائم وهدايا وتجارب", text: "كل دعوة توضح ماذا ستحصل عليه: قسيمة، بطاقة هدية، منتج، أو تجربة مجانية." },
    { icon: "wallet", title: "اعرف كل شيء قبل القبول", text: "شاهد البريف والموعد والمكان والمقابل قبل أن تقبل أو ترفض." },
    { icon: "star", title: "ملف موثوق", text: "كل ملف يراجعه فريقنا ويعتمده، فتعرف البراندات أنها تستطيع الاعتماد عليك." },
  ],
  howEyebrow: "كيف تعمل",
  howTitle: "من البريف إلى النتائج في أربع خطوات",
  howBizLabel: "إذا كنت صاحب مشروع",
  howCreatorLabel: "إذا كنت صانع محتوى",
  howBiz: [
    "أنشئ حملتك: ماذا وأين ومتى وما المقابل",
    "اختر الاهتمام واختر البلوقرز الذين تريدهم",
    "كل بلوقر تصله دعوتك فيقبل أو يرفض",
    "تابع الردود مباشرة وشاهد نتائج حملتك",
  ],
  howCreator: [
    "سجّل وأكمل ملفك الشخصي",
    "فريقنا يراجع حسابك ويفعّله",
    "تصلك دعوات من البراندات التي تناسب اهتماماتك",
    "اقبل الدعوة، اصنع المحتوى، واستمتع بالمقابل",
  ],
  typesEyebrow: "أنواع الحملات",
  typesTitle: "أي حملة، وأي مقابل",
  types: [
    { title: "قسائم وبطاقات هدايا", text: "امنح البلوقر قسيمة أو بطاقة هدية يستخدمها عندك." },
    { title: "هدايا ومنتجات", text: "أرسل منتجاتك مقابل محتوى صادق." },
    { title: "تجارب مجانية", text: "ادعُ البلوقرز لتجربة مطعمك أو خدمتك." },
    { title: "افتتاحات وفعاليات", text: "املأ افتتاحك ببلوقرز يغطونه مباشرة." },
    { title: "محتوى UGC", text: "محتوى جاهز لإعلاناتك وصفحاتك." },
    { title: "تغطية ميدانية", text: "البلوقرز يزورون موقعك وينشرونه." },
  ],
  whyEyebrow: "لماذا المايكرو إنفلونسرز",
  whyTitle: "جمهور أصغر، وثقة أكبر",
  whyItems: [
    { icon: "heart", title: "تفاعل أعلى", text: "المايكرو إنفلونسرز يحصلون عادةً على تعليقات وحفظ أكثر مقارنة بعدد متابعيهم من الحسابات الكبيرة." },
    { icon: "people", title: "وصول محلي حقيقي", text: "متابعوهم يعيشون حيث يعيش عملاؤك، في الكويت والخليج." },
    { icon: "coins", title: "ميزانية تذهب أبعد", text: "عشرون صوتاً موثوقاً قد تكلّف أقل من إعلان مشهور واحد، وتصل لعدد أكبر." },
  ],
  exampleEyebrow: "مثال",
  exampleTitle: "افتتاح كافيه بباقة ٥٠ بلوقر",
  exampleText:
    "كافيه يشترك في باقة ٥٠ بلوقر، يكتب بريفاً واحداً ويرفق صور المنيو، ويختار بلوقرز المطاعم واللايف ستايل في السالمية، ويمنح كل واحد قسيمة بقيمة ١٠ د.ك. البلوقرز يقبلون من جوالاتهم، والكافيه يشاهد الردود مباشرة.",
  exampleRows: [
    ["الباقة: ٥٠ بلوقر", "٢٥٠ د.ك"],
    ["سعر البلوقر الواحد", "٥ د.ك"],
    ["مقابل كل بلوقر", "قسيمة ١٠ د.ك من الكافيه"],
  ],
  exampleTotal: ["المبلغ المدفوع لـ Inflora", "٢٥٠ د.ك"],
  exampleNote: "القسيمة يقدّمها الكافيه بنفسه. مثال للتوضيح.",
  faqEyebrow: "الأسئلة الشائعة",
  faqTitle: "أسئلة نسمعها كثيراً",
  faq: [
    { q: "من يمكنه الانضمام كصانع محتوى؟", a: "كل من يصنع محتوى على إنستغرام أو تيك توك أو سناب شات. فريقنا يراجع كل حساب قبل أن تتمكن البراندات من دعوته." },
    { q: "كم التكلفة؟", a: "يختار صاحب المشروع باقة حسب عدد البلوقرز: ٥٠ بـ ٢٥٠ د.ك، أو ١٠٠ بـ ٤٠٠ د.ك، أو ١٥٠ بـ ٥٥٠ د.ك، أو ٢٠٠ بـ ٧٠٠ د.ك. والتسجيل مجاني للبلوقرز." },
    { q: "هل أحتاج أتواصل مع كل بلوقر؟", a: "لا. أنت تختار البلوقرز من القائمة، ويصل لكل واحد إشعار ليقبل أو يرفض، وتشاهد كل الردود مباشرة في لوحتك." },
    { q: "هل أدفع للبلوقرز؟", a: "لا يحصل البلوقرز على مبلغ مالي، بل توضح كل حملة ما سيحصلون عليه: قسيمة أو بطاقة هدية أو منتج أو تجربة مجانية." },
    { q: "هل أستطيع إدارة أكثر من براند؟", a: "نعم. حساب المشروع الواحد يمكنه إضافة وإدارة أكثر من براند." },
    { q: "هل المنصة للكويت فقط؟", a: "نبدأ في الكويت ونخطط للتوسع في دول الخليج." },
  ],
  finalTitle: "جاهز تنمّي تأثيرك؟",
  finalText: "أنشئ حسابك المجاني في دقيقة.",
};

export function getHomeContent(lang: Lang): HomeContent {
  return lang === "ar" ? ar : en;
}
