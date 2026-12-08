/**
 * Content model of the landing. Shapes mirror the future Sanity documents
 * (siteSettings, landingPage, product, reference, leadForm, plus the architect,
 * build-up and comparison blocks of landingPage), so swapping the
 * static files in src/content for GROQ queries touches only src/lib/data.ts.
 */

export type ImageAsset = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type Phone = {
  /** As shown to people, e.g. «+38 096 022 11 05» */
  display: string;
  /** E.164 without spaces, e.g. «+380960221105» */
  e164: string;
};

export type MessengerKind = "telegram" | "whatsapp" | "viber";

export type Messenger = {
  kind: MessengerKind;
  label: string;
  href: string;
};

export type NavItem = { label: string; href: string };

export type Address = {
  city: string;
  lines: string[];
  mapUrl?: string;
};

export type SiteSettings = {
  companyName: string;
  logo: { header: ImageAsset; footer: ImageAsset };
  phone: Phone;
  email: string;
  addresses: Address[];
  messengers: Messenger[];
  nav: NavItem[];
  header: {
    ctaLabel: string;
    menuOpenLabel: string;
    menuCloseLabel: string;
  };
  messengerWidget: {
    title: string;
    text: string;
    openLabel: string;
    closeLabel: string;
  };
  footer: {
    contactsTitle: string;
    navTitle: string;
    note: string;
    copyright: string;
  };
  seo: { title: string; description: string };
  labels: {
    phone: string;
    email: string;
    writeIn: string;
    lightbox: LightboxLabels;
  };
};

export type LightboxLabels = {
  open: string;
  close: string;
  prev: string;
  next: string;
  photos: string;
};

export type HeroContent = {
  eyebrow: string;
  title: string;
  lead: string;
  images: { image: ImageAsset; caption: string }[];
  ctas: { label: string; href: string }[];
};

export type SpecGroup = { title: string; items: string[] };

export type PriceRow = {
  name: string;
  sku?: string;
  size: string;
  colorName: string;
  /** Hex for the colour dot; omitted for «за палітрою» rows */
  swatch?: string;
  pack: string;
  price: string;
};

export type PriceTable = {
  columns: { name: string; size: string; color: string; pack: string; price: string };
  rows: PriceRow[];
};

export type Product = {
  /** Stable id: anchor on the page and value in the lead form */
  id: string;
  tag: string;
  name: string;
  /** Option text in the form's product select, e.g. «StoCleyer W — імітація дерева» */
  formLabel: string;
  title: string;
  description: string;
  images: ImageAsset[];
  specs: SpecGroup[];
  priceTable: PriceTable;
  comment?: string;
  buyLabel: string;
};

export type Reference = {
  id: string;
  title: string;
  caption: string;
  /** Product id the object is built with */
  productId?: string;
  images: ImageAsset[];
};

export type ReferencesContent = {
  tag: string;
  title: string;
  text: string;
  items: Reference[];
};

/**
 * Button that leads to the lead form (optionally switching it to the
 * architect mode). With `file` it becomes a download link instead.
 */
export type FormCta = {
  label: string;
  audience?: LeadAudience;
  /** URL of a downloadable file (e.g. technical data sheet PDF) */
  file?: string;
};

export type ArchitectContent = {
  anchor: string;
  tag: string;
  title: string;
  text: string;
  benefitsTitle: string;
  benefits: string[];
  image: ImageAsset;
  cta: FormCta;
};

export type BuildUpLayer = { title: string; text: string };

export type SystemBuildUp = {
  productId: string;
  title: string;
  subtitle: string;
  image: ImageAsset;
  /** Ordered from the wall outwards */
  layers: BuildUpLayer[];
};

export type BuildUpContent = {
  anchor: string;
  tag: string;
  title: string;
  text: string;
  systems: SystemBuildUp[];
  note: string;
  ctas: FormCta[];
};

export type ComparisonContent = {
  anchor: string;
  tag: string;
  title: string;
  text: string;
  criterionLabel: string;
  /** Compared solutions; `highlight` marks the STO products */
  options: { name: string; highlight?: boolean }[];
  /** `values` follow the order of `options` */
  rows: { criterion: string; values: string[] }[];
  note: string;
  cta: FormCta;
};

export type LeadAudience = "client" | "architect";

export type LeadFormContent = {
  anchor: string;
  tag: string;
  title: string;
  text: string;
  requiredHint: string;
  optionalHint: string;
  /** Accessible name of the client/architect switcher */
  audienceLabel: string;
  audiences: Record<LeadAudience, { label: string; title: string; submitLabel: string }>;
  fields: {
    firstName: { label: string; error: string };
    /** Client mode only */
    lastName: { label: string; error: string };
    /** Architect mode only */
    company: { label: string };
    phone: { label: string; placeholder: string; error: string };
    email: { label: string; error: string };
    /** Architect mode only */
    objectName: { label: string };
    product: { label: string; emptyOption: string };
    /** Multi-select chips; options are edited in the CMS */
    objectType: { label: string; options: string[] };
    notes: Record<LeadAudience, { label: string; placeholder: string }>;
  };
  /** Shown right next to the submit button, e.g. response time */
  responseNote: string;
  sendingLabel: string;
  success: { title: string; text: string; again: string };
  errorText: string;
  privacyNote: string;
};
