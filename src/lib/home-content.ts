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
    "Inflora connects brands with the right content creators. Post a campaign, receive applications from creators who match it, choose who you want and pay once. No more messaging people one by one.",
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
  trust: ["Creators reviewed by our team", "KNET and card payments", "Paid, gifted or free-experience campaigns", "One dashboard from brief to results"],
  problemEyebrow: "Why Inflora",
  problemTitle: "Influencer marketing shouldn't take fifty DMs",
  beforeLabel: "Without Inflora",
  afterLabel: "With Inflora",
  problems: [
    { before: "Searching Instagram for creators and messaging each one", after: "Matching creators are notified and apply to you" },
    { before: "Prices unclear until you ask", after: "Every creator lists their prices upfront" },
    { before: "Spreadsheets to track who posted and when", after: "Links and proof of every post in one place" },
    { before: "Separate transfers to every creator", after: "One cart, one payment, one invoice" },
    { before: "No way to know who delivers well", after: "Ratings from real brands after each campaign" },
  ],
  bizEyebrow: "For businesses",
  bizTitle: "Everything you need to run creator campaigns",
  bizText: "Restaurants, cafés, perfume, beauty, fashion, clinics, shops: if you want people talking about your brand, Inflora makes it simple.",
  bizItems: [
    { icon: "brief", title: "Create a campaign in minutes", text: "Set the niche, platform, follower range, content type, dates, location and what you offer in return." },
    { icon: "match", title: "Smart matching", text: "We notify the creators whose niche, audience and location fit your campaign, so you only hear from relevant people." },
    { icon: "people", title: "Compare and choose", text: "See every applicant's profile, followers, engagement, past work and prices side by side. Pick the number you need." },
    { icon: "cart", title: "One cart, one payment", text: "Add your chosen creators to a cart and pay once with KNET or card. You get an electronic invoice." },
    { icon: "check", title: "Track delivery", text: "Creators upload their post links and proof. Follow each campaign from booking to the last story." },
    { icon: "star", title: "Rate and repeat", text: "Rate each creator after the campaign and build a shortlist of the people who work best for your brand." },
  ],
  creatorEyebrow: "For creators",
  creatorTitle: "Get discovered by brands that fit you",
  creatorText: "Whether you have 3,000 followers or 80,000, your audience trusts you. Inflora brings brands to you.",
  creatorItems: [
    { icon: "profile", title: "A professional profile", text: "Show your accounts, niches, past work, prices and reviews in one page that brands can trust." },
    { icon: "bell", title: "Campaigns come to you", text: "Get notified when a campaign matches your niche, audience and location. No more chasing brands." },
    { icon: "tap", title: "Apply in one tap", text: "Read the brief, the reward and the dates, then apply or skip. You decide what you take on." },
    { icon: "gift", title: "Paid, gifts or experiences", text: "Choose the campaigns you accept: paid work, products and gifts, free experiences, or all of them." },
    { icon: "wallet", title: "Clear earnings", text: "See what each campaign pays before you apply, and track what you are owed in your dashboard." },
    { icon: "star", title: "Build your reputation", text: "Every completed campaign adds a rating to your profile and helps you land the next one." },
  ],
  howEyebrow: "How it works",
  howTitle: "From brief to results in four steps",
  howBizLabel: "If you're a business",
  howCreatorLabel: "If you're a creator",
  howBiz: [
    "Create your campaign: what, where, when, and what you offer",
    "Matching creators get notified and apply",
    "Choose the creators you want and pay once",
    "Creators deliver, you follow the posts and rate them",
  ],
  howCreator: [
    "Sign up and complete your profile",
    "Our team reviews and approves your account",
    "Get matching campaigns and apply to the ones you like",
    "Deliver the content, upload your links and get paid",
  ],
  typesEyebrow: "Campaign types",
  typesTitle: "Any campaign, any reward",
  types: [
    { title: "Paid campaigns", text: "A set fee per creator or per piece of content." },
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
  exampleTitle: "A café opening, end to end",
  exampleText:
    "A café wants 20 food and lifestyle creators with 5,000 to 50,000 followers, each posting 3 stories, in return for a free visit and 10 KD. 35 creators apply. The café picks 20 and pays once.",
  exampleRows: [
    ["20 creators × 10 KD", "200 KD"],
    ["Platform fee (15%)", "30 KD"],
  ],
  exampleTotal: ["Total invoice", "230 KD"],
  exampleNote: "Figures for illustration only.",
  faqEyebrow: "FAQ",
  faqTitle: "Questions we hear often",
  faq: [
    { q: "Who can join as a creator?", a: "Anyone creating content on Instagram, TikTok or Snapchat. Every account is reviewed by our team before it can apply to campaigns." },
    { q: "How do businesses pay?", a: "Businesses pay once for all the creators they choose, with KNET or a bank card, and receive an electronic invoice." },
    { q: "Do I have to contact every creator?", a: "No. Creators apply to your campaign with their profile and prices. You choose, and the platform confirms the booking and reminds them of the dates." },
    { q: "Can a campaign be gifts only?", a: "Yes. Campaigns can be paid, gifts and products, free experiences, or a mix. Creators choose which kinds they accept." },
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
    "إنفلورا تربط البراندات بصنّاع المحتوى المناسبين. انشر حملتك، واستقبل طلبات من البلوقرز المطابقين لها، واختر من تريد وادفع مرة واحدة. بدون مراسلة كل شخص على حدة.",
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
  trust: ["حسابات يراجعها فريقنا", "الدفع بـ KNET والبطاقات", "حملات مدفوعة أو هدايا أو تجارب مجانية", "لوحة واحدة من البريف حتى النتائج"],
  problemEyebrow: "لماذا إنفلورا",
  problemTitle: "التسويق مع المؤثرين لا يحتاج خمسين رسالة",
  beforeLabel: "بدون إنفلورا",
  afterLabel: "مع إنفلورا",
  problems: [
    { before: "البحث في إنستغرام عن البلوقرز ومراسلة كل واحد", after: "البلوقرز المطابقون يصلهم إشعار ويتقدمون لك" },
    { before: "الأسعار غير واضحة حتى تسأل", after: "كل بلوقر يعرض أسعاره بوضوح" },
    { before: "جداول لمتابعة من نشر ومتى", after: "روابط وإثباتات كل نشر في مكان واحد" },
    { before: "تحويل منفصل لكل بلوقر", after: "سلة واحدة ودفعة واحدة وفاتورة واحدة" },
    { before: "لا تعرف من يلتزم ويقدّم جودة", after: "تقييمات من براندات حقيقية بعد كل حملة" },
  ],
  bizEyebrow: "للمشاريع",
  bizTitle: "كل ما تحتاجه لإدارة حملات صنّاع المحتوى",
  bizText: "مطاعم، كافيهات، عطور، تجميل، أزياء، عيادات، محلات: إذا تريد الناس تتكلم عن براندك، إنفلورا تسهّل عليك.",
  bizItems: [
    { icon: "brief", title: "أنشئ حملتك في دقائق", text: "حدد التخصص والمنصة وعدد المتابعين ونوع المحتوى والتاريخ والموقع والمقابل." },
    { icon: "match", title: "مطابقة ذكية", text: "نرسل إشعاراً للبلوقرز الذين يناسب تخصصهم وجمهورهم وموقعهم حملتك، فتصلك طلبات مناسبة فقط." },
    { icon: "people", title: "قارن واختر", text: "شاهد ملف كل متقدم ومتابعيه وتفاعله وأعماله السابقة وأسعاره، واختر العدد الذي تحتاجه." },
    { icon: "cart", title: "سلة واحدة ودفعة واحدة", text: "أضف البلوقرز الذين اخترتهم إلى السلة وادفع مرة واحدة بـ KNET أو البطاقة، مع فاتورة إلكترونية." },
    { icon: "check", title: "تابع التنفيذ", text: "البلوقرز يرفعون روابط النشر والإثباتات، وتتابع كل حملة من الحجز حتى آخر ستوري." },
    { icon: "star", title: "قيّم وكرّر", text: "قيّم كل بلوقر بعد الحملة، وكوّن قائمتك المفضلة من الأنسب لبراندك." },
  ],
  creatorEyebrow: "لصنّاع المحتوى",
  creatorTitle: "البراندات المناسبة لك تجدك",
  creatorText: "سواء عندك ٣ آلاف متابع أو ٨٠ ألف، جمهورك يثق فيك. إنفلورا توصّل البراندات لك.",
  creatorItems: [
    { icon: "profile", title: "بروفايل احترافي", text: "اعرض حساباتك وتخصصاتك وأعمالك السابقة وأسعارك وتقييماتك في صفحة واحدة تثق فيها البراندات." },
    { icon: "bell", title: "الحملات توصلك", text: "يصلك إشعار عندما تناسب حملة تخصصك وجمهورك وموقعك. لا داعي لملاحقة البراندات." },
    { icon: "tap", title: "تقدّم بضغطة", text: "اقرأ البريف والمقابل والمواعيد، ثم تقدّم أو تجاهل. القرار لك." },
    { icon: "gift", title: "مدفوعة أو هدايا أو تجارب", text: "اختر نوع الحملات التي تقبلها: مدفوعة، منتجات وهدايا، تجارب مجانية، أو جميعها." },
    { icon: "wallet", title: "أرباح واضحة", text: "اعرف مقابل كل حملة قبل أن تتقدم، وتابع مستحقاتك من لوحتك." },
    { icon: "star", title: "ابنِ سمعتك", text: "كل حملة تنجزها تضيف تقييماً لملفك وتساعدك في الحصول على الحملة التالية." },
  ],
  howEyebrow: "كيف تعمل",
  howTitle: "من البريف إلى النتائج في أربع خطوات",
  howBizLabel: "إذا كنت صاحب مشروع",
  howCreatorLabel: "إذا كنت صانع محتوى",
  howBiz: [
    "أنشئ حملتك: ماذا وأين ومتى وما المقابل",
    "البلوقرز المطابقون يصلهم إشعار ويتقدمون",
    "اختر من تريد وادفع مرة واحدة",
    "البلوقرز ينفذون، وتتابع النشر وتقيّمهم",
  ],
  howCreator: [
    "سجّل وأكمل ملفك الشخصي",
    "فريقنا يراجع حسابك ويفعّله",
    "تصلك الحملات المناسبة وتتقدم لما يعجبك",
    "نفّذ المحتوى وارفع الروابط واستلم مستحقاتك",
  ],
  typesEyebrow: "أنواع الحملات",
  typesTitle: "أي حملة، وأي مقابل",
  types: [
    { title: "حملات مدفوعة", text: "مبلغ محدد لكل بلوقر أو لكل محتوى." },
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
  exampleTitle: "افتتاح كافيه من البداية للنهاية",
  exampleText:
    "كافيه يطلب ٢٠ بلوقر من تخصص المطاعم واللايف ستايل، بعدد متابعين من ٥ آلاف إلى ٥٠ ألف، كل واحد ينشر ٣ ستوريات، مقابل ضيافة مجانية و١٠ د.ك. يتقدم ٣٥ بلوقر، فيختار الكافيه ٢٠ منهم ويدفع مرة واحدة.",
  exampleRows: [
    ["٢٠ بلوقر × ١٠ د.ك", "٢٠٠ د.ك"],
    ["رسوم المنصة (١٥٪)", "٣٠ د.ك"],
  ],
  exampleTotal: ["إجمالي الفاتورة", "٢٣٠ د.ك"],
  exampleNote: "الأرقام للتوضيح فقط.",
  faqEyebrow: "الأسئلة الشائعة",
  faqTitle: "أسئلة نسمعها كثيراً",
  faq: [
    { q: "من يمكنه الانضمام كصانع محتوى؟", a: "كل من يصنع محتوى على إنستغرام أو تيك توك أو سناب شات. فريقنا يراجع كل حساب قبل أن يتمكن من التقدم للحملات." },
    { q: "كيف يدفع أصحاب المشاريع؟", a: "يدفع صاحب المشروع مرة واحدة لكل البلوقرز الذين اختارهم، عبر KNET أو البطاقة البنكية، ويستلم فاتورة إلكترونية." },
    { q: "هل أحتاج أتواصل مع كل بلوقر؟", a: "لا. البلوقرز يتقدمون لحملتك بملفاتهم وأسعارهم، وأنت تختار، والمنصة تؤكد الحجز وتذكّرهم بالمواعيد." },
    { q: "هل يمكن أن تكون الحملة هدايا فقط؟", a: "نعم. الحملات يمكن أن تكون مدفوعة، أو هدايا ومنتجات، أو تجارب مجانية، أو مزيجاً منها. وكل بلوقر يختار ما يقبله." },
    { q: "هل أستطيع إدارة أكثر من براند؟", a: "نعم. حساب المشروع الواحد يمكنه إضافة وإدارة أكثر من براند." },
    { q: "هل المنصة للكويت فقط؟", a: "نبدأ في الكويت ونخطط للتوسع في دول الخليج." },
  ],
  finalTitle: "جاهز تنمّي تأثيرك؟",
  finalText: "أنشئ حسابك المجاني في دقيقة.",
};

export function getHomeContent(lang: Lang): HomeContent {
  return lang === "ar" ? ar : en;
}
