import { Check } from "lucide-react";
import type { ArchitectContent } from "@/content/types";
import FormCtaButton from "@/components/form/FormCtaButton";
import Img from "@/components/ui/Img";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";

/** Dark band for architects: pitch, what they get, CTA that opens the form in architect mode */
export default function ArchitectSection({ content: c }: { content: ArchitectContent }) {
  const titleId = `${c.anchor}-title`;
  return (
    <section id={c.anchor} aria-labelledby={titleId} className="section-y scroll-mt-header bg-ink text-white">
      <div className="container-page grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div>
          <SectionHeading tag={c.tag} title={c.title} text={c.text} id={titleId} inverted />

          <h3 className="mt-10 text-h3 text-white">{c.benefitsTitle}</h3>
          <ul className="mt-4 border-b border-line-dark">
            {c.benefits.map((item) => (
              <li key={item} className="flex gap-3.5 border-t border-line-dark py-3.5 text-[15px] text-white/85">
                <span aria-hidden className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-ink">
                  <Check size={13} strokeWidth={3} />
                </span>
                {item}
              </li>
            ))}
          </ul>

          <FormCtaButton cta={c.cta} className="mt-8 w-full text-center sm:w-auto" />
        </div>

        <Reveal className="relative">
          <div aria-hidden className="absolute -left-4 -top-4 h-1/2 w-1/3 bg-brand sm:-left-6 sm:-top-6" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-ink-soft lg:aspect-[4/4.6]">
            <Img src={c.image.src} alt={c.image.alt} fill sizes="(max-width: 1024px) 100vw, 560px" className="object-cover" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
