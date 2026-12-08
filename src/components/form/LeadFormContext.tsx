"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { LeadAudience } from "@/content/types";

type FormRequest = {
  /** Preselects the product in the form */
  product?: string;
  /** Switches the form to client or architect mode */
  audience?: LeadAudience;
};

type Ctx = {
  product: string;
  setProduct: (id: string) => void;
  audience: LeadAudience;
  setAudience: (audience: LeadAudience) => void;
  /** Bumped by CTA buttons so the form knows to take focus after the scroll */
  focusRequest: number;
  requestForm: (request?: FormRequest) => void;
};

const LeadFormContext = createContext<Ctx | null>(null);

export function LeadFormProvider({ anchor, children }: { anchor: string; children: ReactNode }) {
  const [product, setProduct] = useState("");
  const [audience, setAudience] = useState<LeadAudience>("client");
  const [focusRequest, setFocusRequest] = useState(0);

  const requestForm = useCallback(
    ({ product: productId, audience: nextAudience }: FormRequest = {}) => {
      if (productId) setProduct(productId);
      if (nextAudience) setAudience(nextAudience);
      document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth", block: "start" });
      setFocusRequest((n) => n + 1);
    },
    [anchor],
  );

  const value = useMemo(
    () => ({ product, setProduct, audience, setAudience, focusRequest, requestForm }),
    [product, audience, focusRequest, requestForm],
  );
  return <LeadFormContext.Provider value={value}>{children}</LeadFormContext.Provider>;
}

export function useLeadForm() {
  const ctx = useContext(LeadFormContext);
  if (!ctx) throw new Error("useLeadForm must be used inside LeadFormProvider");
  return ctx;
}
