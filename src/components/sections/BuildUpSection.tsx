import { Info } from "lucide-react";
import type { BuildUpContent } from "@/content/types";
import FormCtaButton from "@/components/form/FormCtaButton";
import Img from "@/components/ui/Img";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";

/** «Фасадний пиріг»: layer stack of each product system, from the wall outwards */
export default function BuildUpSection({ content: c }: { content: BuildUpContent }) {
  const titleId = `${c.anchor}-title`;
  return (
    <section id={c.anchor} aria-labelledby={titleId} className="section-y scroll-mt-header bg-white">
      <div className="container-page">
        <SectionHeading tag={c.tag} title={c.title} text={c.text} id={titleId} className="max-w-3xl" />

        <div className="mt-10 grid gap-6 lg:mt-12 lg:grid-cols-2 lg:gap-8">
          {c.systems.map((system, i) => (
            <Reveal key={system.productId} delay={i * 0.08} className="overflow-hidden rounded-card border border-line bg-white">
              <div className="relative aspect-[16/9] bg-sand-dark">
                <Img src={system.image.src} alt={system.image.alt} fill sizes="(max-width: 1024px) 100vw, 600px" className="object-cover" />
              </div>
              <div className="border-t-[3px] border-brand p-6 sm:p-7">
                <h3 className="font-display text-[22px] font-extrabold leading-tight text-ink">{system.title}</h3>
                <p className="mt-1 text-[14.5px] text-ink-muted">{system.subtitle}</p>

                <ol className="mt-5">
                  {system.layers.map((layer, n) => (
                    <li key={layer.title} className="grid grid-cols-[2rem_1fr] gap-3 border-t border-line py-3 first:border-none">
                      <span
                        aria-hidden
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-ink font-display text-[13px] font-bold text-white"
                      >
                        {n + 1}
                      </span>
                      <div>
                        <p className="text-[15px] font-semibold text-ink">{layer.title}</p>
                        <p className="mt-0.5 text-[14px] text-ink-soft">{layer.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </Reveal>
          ))}
        </div>

        <p className="mt-6 flex max-w-3xl gap-3 border-l-[3px] border-brand py-2 pl-4 text-[14px] text-ink-soft">
          <Info size={18} aria-hidden className="mt-0.5 shrink-0 text-ink-muted" />
          {c.note}
        </p>

        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          {c.ctas.map((cta, i) => (
            <FormCtaButton key={cta.label} cta={cta} variant={i === 0 ? "primary" : "outline"} className="text-center" />
          ))}
        </div>
      </div>
    </section>
  );
}
