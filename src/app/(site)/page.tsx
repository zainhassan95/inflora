import Link from "next/link";
import Pricing from "@/components/Pricing";
import { getT } from "@/lib/i18n";
import { getHomeContent } from "@/lib/home-content";
import Icon from "@/components/Icon";

function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return <p className={`eyebrow ${light ? "text-sand/70" : "text-ink/50"}`}>{children}</p>;
}

function Title({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return <h2 className={`mt-3 font-serif text-3xl leading-tight md:text-5xl ${light ? "text-cream" : "text-ink"}`}>{children}</h2>;
}

export default async function Home() {
  const { lang } = await getT();
  const c = getHomeContent(lang);
  const num = (n: number) => (lang === "ar" ? n.toLocaleString("ar-EG") : String(n));

  return (
    <div className="-mt-8">
      {/* Hero */}
      <section className="full-bleed overflow-hidden bg-ink text-sand">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-14 md:grid-cols-2 md:pt-20">
          <div>
            <Eyebrow light>{c.heroEyebrow}</Eyebrow>
            <h1 className="mt-5 font-serif text-5xl leading-[1.05] text-cream md:text-7xl">{c.heroTitle}</h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-sand/85 md:text-lg">{c.heroText}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link className="btn-sand px-7 py-3 text-base" href="/signup?role=business">{c.ctaBusiness}</Link>
              <Link className="btn-outline-light px-7 py-3 text-base" href="/signup?role=blogger">{c.ctaCreator}</Link>
            </div>
            <p className="mt-6 text-xs text-sand/60">{c.heroNote}</p>
          </div>

          {/* Product preview card */}
          <div className="relative">
            <div className="absolute -inset-6 rounded-[2rem] bg-sand/5 blur-2xl" aria-hidden />
            <div className="relative rounded-3xl border border-sand/15 bg-ink-soft p-6 shadow-2xl">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-medium text-cream">{c.mock.title}</div>
                  <div className="mt-1 text-xs text-sand/60">{c.mock.meta}</div>
                </div>
                <span className="rounded-full bg-sand/15 px-3 py-1 text-xs text-sand">{c.mock.status}</span>
              </div>
              <div className="mt-6 grid grid-cols-3 gap-3 text-center">
                {[[c.mock.applied, num(35)], [c.mock.selected, `${num(18)}/${num(20)}`], [c.mock.reward, lang === "ar" ? "١٠ د.ك" : "10 KD"]].map(([k, v]) => (
                  <div key={k} className="rounded-2xl bg-ink/60 px-2 py-4">
                    <div className="font-serif text-3xl text-cream">{v}</div>
                    <div className="mt-1 text-[11px] text-sand/60">{k}</div>
                  </div>
                ))}
              </div>
              <ul className="mt-6 space-y-2">
                {c.mock.names.map((n, i) => (
                  <li key={n} className="flex items-center gap-3 rounded-xl bg-ink/40 px-3 py-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sand/20 text-sm text-cream">{n.slice(0, 1)}</span>
                    <span className="flex-1 text-sm text-cream">{n}</span>
                    <span className="text-xs text-sand/60" dir="ltr">{["12.4K", "18.5K", "9.1K", "31K", "7.8K"][i]}</span>
                    <span className={`flex h-6 w-6 items-center justify-center rounded-full ${i < 4 ? "bg-sand text-ink" : "border border-sand/40 text-transparent"}`}>
                      <Icon name="check" className="h-4 w-4" />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="border-t border-sand/10">
          <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 py-6 text-center text-xs text-sand/75 md:grid-cols-4 md:text-sm">
            {c.trust.map((x) => <li key={x}>{x}</li>)}
          </ul>
        </div>
      </section>

      {/* Problem / solution */}
      <section className="py-20">
        <div className="max-w-2xl"><Eyebrow>{c.problemEyebrow}</Eyebrow><Title>{c.problemTitle}</Title></div>
        <div className="mt-10 overflow-hidden rounded-3xl border border-ink/10 bg-white">
          <div className="grid grid-cols-2 bg-stone/60 text-sm font-medium">
            <div className="px-5 py-3 text-ink/50">{c.beforeLabel}</div>
            <div className="px-5 py-3">{c.afterLabel}</div>
          </div>
          {c.problems.map((p) => (
            <div key={p.before} className="grid grid-cols-2 border-t border-ink/10 text-sm md:text-base">
              <div className="px-5 py-4 text-ink/45 line-through decoration-ink/20">{p.before}</div>
              <div className="flex items-start gap-2 px-5 py-4"><Icon name="check" className="mt-0.5 h-5 w-5 shrink-0" />{p.after}</div>
            </div>
          ))}
        </div>
      </section>

      {/* For businesses */}
      <section id="businesses" className="full-bleed scroll-mt-20 bg-stone/50 py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid gap-6 md:grid-cols-2 md:items-end">
            <div><Eyebrow>{c.bizEyebrow}</Eyebrow><Title>{c.bizTitle}</Title></div>
            <p className="text-ink/70 md:text-lg">{c.bizText}</p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {c.bizItems.map((it) => (
              <div key={it.title} className="rounded-3xl bg-white p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-sand"><Icon name={it.icon} /></div>
                <h3 className="mt-5 text-lg font-medium">{it.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/65">{it.text}</p>
              </div>
            ))}
          </div>
          <Link className="btn mt-10 px-7 py-3" href="/signup?role=business">{c.ctaBusiness}</Link>
        </div>
      </section>

      {/* For creators */}
      <section id="creators" className="full-bleed scroll-mt-20 bg-ink py-20 text-sand">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid gap-6 md:grid-cols-2 md:items-end">
            <div><Eyebrow light>{c.creatorEyebrow}</Eyebrow><Title light>{c.creatorTitle}</Title></div>
            <p className="text-sand/75 md:text-lg">{c.creatorText}</p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {c.creatorItems.map((it) => (
              <div key={it.title} className="rounded-3xl border border-sand/15 p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sand text-ink"><Icon name={it.icon} /></div>
                <h3 className="mt-5 text-lg font-medium text-cream">{it.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-sand/70">{it.text}</p>
              </div>
            ))}
          </div>
          <Link className="btn-sand mt-10 px-7 py-3" href="/signup?role=blogger">{c.ctaCreator}</Link>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-20 py-20">
        <div className="max-w-2xl"><Eyebrow>{c.howEyebrow}</Eyebrow><Title>{c.howTitle}</Title></div>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {[[c.howBizLabel, c.howBiz], [c.howCreatorLabel, c.howCreator]].map(([label, steps]) => (
            <div key={label as string} className="rounded-3xl border border-ink/10 bg-white p-7">
              <div className="text-sm font-medium text-ink/50">{label as string}</div>
              <ol className="mt-5 space-y-5">
                {(steps as string[]).map((s, i) => (
                  <li key={s} className="flex gap-4">
                    <span className="font-serif text-3xl leading-none text-ink/30">{num(i + 1)}</span>
                    <span className="pt-1">{s}</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      {/* Campaign types */}
      <section className="full-bleed bg-stone/50 py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="max-w-2xl"><Eyebrow>{c.typesEyebrow}</Eyebrow><Title>{c.typesTitle}</Title></div>
          <div className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-ink/10 bg-ink/10 sm:grid-cols-2 lg:grid-cols-3">
            {c.types.map((x) => (
              <div key={x.title} className="bg-cream p-6">
                <h3 className="font-serif text-2xl">{x.title}</h3>
                <p className="mt-2 text-sm text-ink/65">{x.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why micro-influencers + example */}
      <section className="grid gap-12 py-20 lg:grid-cols-2">
        <div>
          <Eyebrow>{c.whyEyebrow}</Eyebrow><Title>{c.whyTitle}</Title>
          <div className="mt-10 space-y-6">
            {c.whyItems.map((it) => (
              <div key={it.title} className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-ink text-sand"><Icon name={it.icon} /></div>
                <div><h3 className="font-medium">{it.title}</h3><p className="mt-1 text-sm leading-relaxed text-ink/65">{it.text}</p></div>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-3xl bg-ink p-8 text-sand">
          <Eyebrow light>{c.exampleEyebrow}</Eyebrow>
          <h3 className="mt-3 font-serif text-3xl text-cream">{c.exampleTitle}</h3>
          <p className="mt-4 text-sm leading-relaxed text-sand/75">{c.exampleText}</p>
          <div className="mt-6 divide-y divide-sand/15 rounded-2xl border border-sand/15">
            {c.exampleRows.map(([k, v]) => (
              <div key={k} className="flex justify-between px-4 py-3 text-sm"><span>{k}</span><span>{v}</span></div>
            ))}
            <div className="flex justify-between px-4 py-3 font-medium text-cream"><span>{c.exampleTotal[0]}</span><span>{c.exampleTotal[1]}</span></div>
          </div>
          <p className="mt-3 text-xs text-sand/50">{c.exampleNote}</p>
        </div>
      </section>

      <Pricing lang={lang} />

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 py-10">
        <div className="max-w-2xl"><Eyebrow>{c.faqEyebrow}</Eyebrow><Title>{c.faqTitle}</Title></div>
        <div className="mt-10 divide-y divide-ink/10 rounded-3xl border border-ink/10 bg-white">
          {c.faq.map((f) => (
            <details key={f.q} className="group px-6 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                {f.q}<span className="text-xl text-ink/40 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-ink/65">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mt-16 rounded-[2rem] bg-ink px-6 py-16 text-center text-sand">
        <h2 className="font-serif text-4xl text-cream md:text-5xl">{c.finalTitle}</h2>
        <p className="mt-4 text-sand/75">{c.finalText}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link className="btn-sand px-7 py-3" href="/signup?role=business">{c.ctaBusiness}</Link>
          <Link className="btn-outline-light px-7 py-3" href="/signup?role=blogger">{c.ctaCreator}</Link>
        </div>
      </section>
    </div>
  );
}
