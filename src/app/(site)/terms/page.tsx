import type { Metadata } from "next";
import { getLang } from "@/lib/i18n";
import { TERMS_DATE } from "@/lib/terms";

export const metadata: Metadata = { title: "الشروط والأحكام · Terms and Conditions" };

type Sec = { id: string; title: string; items: string[]; strong?: boolean };

const AR: Sec[] = [
  { id: "general", title: "١. عام", items: [
    "إنفلورا منصة إلكترونية في دولة الكويت تربط أصحاب المشاريع بالبلوقرز (صنّاع المحتوى) لتنفيذ حملات إعلانية.",
    "بإنشاء حساب أو استخدام المنصة، أنت توافق على هذه الشروط والأحكام. إذا ما توافق عليها، لا تستخدم المنصة.",
    "يجب أن تكون المعلومات اللي تسجّل فيها (الاسم، الإيميل، رقم الهاتف، حسابات التواصل) صحيحة وتخصّك أنت.",
    "يحق لإنفلورا قبول أو رفض أي حساب، وتعليق أو حذف أي حساب يخالف هذه الشروط.",
  ]},
  { id: "influencers", title: "٢. شروط البلوقرز", strong: true, items: [
    "عند قبولك دعوة حملة، تلتزم بالحضور في موعد التصوير المتفق عليه وتنفيذ المحتوى المطلوب في وقته.",
    "لا يُسمح بتفويت موعد التصوير أو عدم الحضور لأي سبب كان.",
    "كل مرة تفوّت فيها موعد تصوير تُسجَّل عليك مخالفة.",
    "إذا تكررت المخالفة ٣ مرات، يتم حذف حسابك نهائياً من المنصة بدون إنذار إضافي، ولا يحق لك المطالبة بأي مكافأة لحملة لم تنفّذها.",
    "تلتزم بنشر المحتوى كما تم الاتفاق عليه مع صاحب المشروع، وعدم حذفه قبل المدة المتفق عليها.",
  ]},
  { id: "brands", title: "٣. شروط أصحاب المشاريع", strong: true, items: [
    "يدفع صاحب المشروع قيمة الباقة أو الحملة مقدماً قبل إطلاقها.",
    "بعد إطلاق الحملة لا يمكن استرجاع المبلغ المدفوع بأي شكل من الأشكال.",
    "يلتزم صاحب المشروع بتوفير المنتج أو الخدمة أو المكافأة المتفق عليها للبلوقرز في موعد التصوير.",
    "يتحمّل صاحب المشروع مسؤولية صحة المعلومات عن منتجه أو خدمته وعن أي عروض يقدّمها.",
  ]},
  { id: "content", title: "٤. المحتوى", items: [
    "يجب أن يلتزم كل المحتوى بقوانين دولة الكويت والآداب العامة.",
    "يحق لصاحب المشروع وإنفلورا استخدام المحتوى المنشور ضمن الحملة لأغراض تسويقية، ما لم يتم الاتفاق على غير ذلك.",
  ]},
  { id: "privacy", title: "٥. الخصوصية", items: [
    "نستخدم معلوماتك لتشغيل المنصة والتواصل معك فقط. أصحاب المشاريع يشوفون معلومات البلوقرز اللازمة للحملة.",
  ]},
  { id: "changes", title: "٦. تعديل الشروط", items: [
    "يحق لإنفلورا تعديل هذه الشروط في أي وقت. نبلغك بالتعديلات المهمة، واستمرارك في استخدام المنصة يعني موافقتك عليها.",
    "للاستفسارات تواصل معنا من خلال «تحدث معنا» في الموقع.",
  ]},
];

const EN: Sec[] = [
  { id: "general", title: "1. General", items: [
    "Inflora is an online platform in Kuwait that connects businesses with influencers (content creators) for advertising campaigns.",
    "By creating an account or using the platform, you agree to these Terms and Conditions. If you do not agree, do not use the platform.",
    "The details you register with (name, email, phone, social accounts) must be correct and your own.",
    "Inflora may accept or refuse any account, and suspend or delete any account that breaks these terms.",
  ]},
  { id: "influencers", title: "2. Influencer terms", strong: true, items: [
    "When you accept a campaign invitation, you must attend the agreed shoot date and deliver the content on time.",
    "Skipping or missing a shoot date is not allowed for any reason.",
    "Each missed shoot date counts as one violation on your account.",
    "After 3 violations, your account is permanently deleted from the platform without further warning, and you cannot claim any reward for a campaign you did not complete.",
    "You must publish the content as agreed with the business and not delete it before the agreed period.",
  ]},
  { id: "brands", title: "3. Business owner terms", strong: true, items: [
    "Business owners pay for the package or campaign in advance, before it launches.",
    "Once a campaign is launched, the amount paid cannot be refunded in any way.",
    "Business owners must provide the agreed product, service or reward to the influencers at the shoot date.",
    "Business owners are responsible for the accuracy of information about their product or service and any offers they make.",
  ]},
  { id: "content", title: "4. Content", items: [
    "All content must follow the laws of Kuwait and public decency.",
    "The business and Inflora may use content published as part of a campaign for marketing, unless agreed otherwise.",
  ]},
  { id: "privacy", title: "5. Privacy", items: [
    "We use your information only to run the platform and contact you. Businesses see the influencer details a campaign needs.",
  ]},
  { id: "changes", title: "6. Changes", items: [
    "Inflora may change these terms at any time. We will tell you about important changes; continuing to use the platform means you accept them.",
    "For questions, contact us through “Talk to us” on the site.",
  ]},
];

export default async function TermsPage() {
  const ar = (await getLang()) === "ar";
  const secs = ar ? AR : EN;
  return (
    <article className="mx-auto max-w-3xl" data-testid="terms">
      <h1 className="h1 mb-2">{ar ? "الشروط والأحكام" : "Terms and Conditions"}</h1>
      <p className="mb-8 text-sm text-ink/60">{ar ? `آخر تحديث: ${TERMS_DATE.ar}` : `Last updated: ${TERMS_DATE.en}`}</p>
      <div className="space-y-6">
        {secs.map((s) => (
          <section key={s.id} id={s.id} className={`card scroll-mt-24 ${s.strong ? "border-2 border-ink" : ""}`}>
            <h2 className="mb-3 text-lg font-semibold">{s.title}</h2>
            <ul className="list-disc space-y-2 ps-5 text-sm leading-7">{s.items.map((i) => <li key={i}>{i}</li>)}</ul>
          </section>
        ))}
      </div>
    </article>
  );
}
