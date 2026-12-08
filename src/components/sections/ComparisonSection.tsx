import { Info } from "lucide-react";
import type { ComparisonContent } from "@/content/types";
import FormCtaButton from "@/components/form/FormCtaButton";
import SectionHeading from "@/components/ui/SectionHeading";
import { cn } from "@/lib/utils";

/** STO products vs. wood and fibre cement. Table on lg+, one card per criterion on smaller screens. */
export default function ComparisonSection({ content: c }: { content: ComparisonContent }) {
  const titleId = `${c.anchor}-title`;
  return (
    <section id={c.anchor} aria-labelledby={titleId} className="section-y scroll-mt-header bg-sand">
      <div className="container-page">
        <SectionHeading tag={c.tag} title={c.title} text={c.text} id={titleId} className="max-w-3xl" />

        <div className="mt-10 hidden overflow-hidden rounded-card border border-line bg-white lg:mt-12 lg:block">
          <table className="w-full table-fixed border-collapse text-left text-[14px]">
            <caption className="sr-only">{c.title}</caption>
            <colgroup>
              <col className="w-[16%]" />
              {c.options.map((o) => (
                <col key={o.name} className={o.highlight ? "bg-brand-soft/60" : undefined} />
              ))}
            </colgroup>
            <thead>
              <tr className="bg-ink text-white">
                <th scope="col" className="px-5 py-4 text-[12.5px] font-semibold uppercase tracking-[0.06em] text-white/70">
                  {c.criterionLabel}
                </th>
                {c.options.map((o) => (
                  <th
                    key={o.name}
                    scope="col"
                    className={cn("px-5 py-4 font-display text-[15px] font-bold", o.highlight && "border-b-[3px] border-brand")}
                  >
                    {o.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {c.rows.map((row) => (
                <tr key={row.criterion} className="border-t border-line first:border-none">
                  <th scope="row" className="px-5 py-4 align-top font-semibold text-ink">
                    {row.criterion}
                  </th>
                  {c.options.map((o, i) => (
                    <td key={o.name} className={cn("px-5 py-4 align-top leading-relaxed", o.highlight ? "text-ink" : "text-ink-soft")}>
                      {row.values[i]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ul className="mt-10 grid gap-4 lg:hidden" aria-label={c.title}>
          {c.rows.map((row) => (
            <li key={row.criterion} className="overflow-hidden rounded-card border border-line bg-white">
              <h3 className="bg-ink px-5 py-3.5 font-display text-[16px] font-bold text-white">{row.criterion}</h3>
              <dl className="divide-y divide-line">
                {c.options.map((o, i) => (
                  <div key={o.name} className={cn("px-5 py-3.5", o.highlight && "border-l-[3px] border-l-brand bg-brand-soft/50")}>
                    <dt className="font-display text-[14px] font-bold text-ink">{o.name}</dt>
                    <dd className={cn("mt-1 text-[14.5px]", o.highlight ? "text-ink" : "text-ink-soft")}>{row.values[i]}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <p className="flex max-w-3xl gap-3 border-l-[3px] border-brand py-2 pl-4 text-[14px] text-ink-soft">
            <Info size={18} aria-hidden className="mt-0.5 shrink-0 text-ink-muted" />
            {c.note}
          </p>
          <FormCtaButton cta={c.cta} className="w-full shrink-0 text-center md:w-auto" />
        </div>
      </div>
    </section>
  );
}
