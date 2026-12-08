"use client";

import { ArrowRight, Download } from "lucide-react";
import type { FormCta } from "@/content/types";
import { buttonClass, type ButtonVariant } from "@/components/ui/buttonStyles";
import { withBasePath } from "@/lib/utils";
import { useLeadForm } from "./LeadFormContext";

type Props = {
  cta: FormCta;
  variant?: ButtonVariant;
  className?: string;
};

/** CTA of the content blocks: scrolls to the lead form (in the given mode) or downloads `cta.file` */
export default function FormCtaButton({ cta, variant = "primary", className }: Props) {
  const { requestForm } = useLeadForm();
  const cls = buttonClass(variant, "lg", className);

  if (cta.file) {
    return (
      <a href={withBasePath(cta.file)} download target="_blank" rel="noopener noreferrer" className={cls}>
        <Download size={18} aria-hidden />
        {cta.label}
      </a>
    );
  }

  return (
    <button type="button" onClick={() => requestForm({ audience: cta.audience })} className={cls}>
      {cta.label}
      <ArrowRight size={18} aria-hidden />
    </button>
  );
}
