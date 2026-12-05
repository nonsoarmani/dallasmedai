import clinicsRaw from '../data/clinics.json';
import specialtiesRaw from '../data/specialties.json';
import locationsRaw from '../data/locations.json';

/* ------------------------------------------------------------------
   SITE SETTINGS: change these in one place.
------------------------------------------------------------------ */
export const SITE = {
  name: 'DallasMedAI',
  url: 'https://dallasmedai.com',
  tagline: 'AI-enabled medical, dental, aesthetic and longevity clinics across Dallas–Fort Worth',
  email: 'hello@dallasmedai.com',
  // Get a free key at https://web3forms.com (enter your email, they send you the key).
  web3formsKey: 'PASTE_YOUR_WEB3FORMS_ACCESS_KEY_HERE',
  featuredPrice: 299,
};

export const YEAR = new Date().getFullYear();

/* ------------------------------------------------------------------
   Types
------------------------------------------------------------------ */
export interface TechItem {
  name: string;
  description: string;
}
export interface FAQ {
  q: string;
  a: string;
}
export interface Clinic {
  slug: string;
  name: string;
  specialty: string;
  location: string;
  address: string;
  city: string;
  zip: string;
  phone: string;
  website: string;
  bookingUrl: string;
  description: string;
  tech: TechItem[];
  priceFrom: string;
  financing: string[];
  freeConsult: boolean;
  featured: boolean;
  verified: boolean;
}
export interface Specialty {
  slug: string;
  name: string;
  pluralName: string;
  icon: string;
  h1: string;
  metaDescription: string;
  tagline: string;
  techShort: string;
  intro: string;
  whatToKnow: string[];
  priceRange: string;
  techToLookFor: string[];
  faqs: FAQ[];
}
export interface Location {
  slug: string;
  name: string;
  label: string;
  intro: string;
}

/* ------------------------------------------------------------------
   Data + validation (gives a friendly error if a clinic has a typo)
------------------------------------------------------------------ */
export const specialties = specialtiesRaw as Specialty[];
export const locations = locationsRaw as Location[];

const byFeaturedThenName = (a: Clinic, b: Clinic) =>
  Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name);

export const clinics = (clinicsRaw as Clinic[]).slice().sort(byFeaturedThenName);

{
  const specSlugs = new Set(specialties.map((s) => s.slug));
  const locSlugs = new Set(locations.map((l) => l.slug));
  const seen = new Set<string>();
  for (const c of clinics) {
    if (seen.has(c.slug)) throw new Error(`Duplicate clinic slug: "${c.slug}". Every clinic needs a unique slug.`);
    seen.add(c.slug);
    if (!specSlugs.has(c.specialty))
      throw new Error(`Clinic "${c.slug}" has unknown specialty "${c.specialty}". Allowed: ${[...specSlugs].join(', ')}`);
    if (!locSlugs.has(c.location))
      throw new Error(`Clinic "${c.slug}" has unknown location "${c.location}". Allowed: ${[...locSlugs].join(', ')}`);
  }
}

/* ------------------------------------------------------------------
   Helpers
------------------------------------------------------------------ */
export const getSpecialty = (slug: string) => specialties.find((s) => s.slug === slug)!;
export const getLocation = (slug: string) => locations.find((l) => l.slug === slug)!;

export function clinicsFor(filter: { specialty?: string; location?: string }) {
  return clinics.filter(
    (c) =>
      (!filter.specialty || c.specialty === filter.specialty) &&
      (!filter.location || c.location === filter.location),
  );
}

export const comboSlug = (specialty: string, location: string) => `${specialty}-in-${location}`;

/** Only combinations that have at least one clinic get a page (avoids thin, empty pages). */
export function comboPaths() {
  const out: { slug: string; specialty: string; location: string; count: number }[] = [];
  for (const s of specialties) {
    for (const l of locations) {
      const count = clinicsFor({ specialty: s.slug, location: l.slug }).length;
      if (count > 0) out.push({ slug: comboSlug(s.slug, l.slug), specialty: s.slug, location: l.slug, count });
    }
  }
  return out;
}

export function techOptions() {
  const names = new Set<string>();
  clinics.forEach((c) => c.tech.forEach((t) => names.add(t.name)));
  return [...names].sort((a, b) => a.localeCompare(b));
}

export const phoneHref = (phone: string) => `tel:+1${phone.replace(/\D/g, '')}`;

/** Street address line; copes with clinics that have no public street address */
export const addressLine = (c: Clinic) =>
  c.address ? `${c.address}, ${c.city}, TX ${c.zip}`.replace(/ TX $/, ' TX') : `${c.city}, TX`;

export const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

/** Rel attribute for outbound clinic links: paid partners = sponsored, free listings = nofollow */
export const outboundRel = (c: Clinic) => (c.featured ? 'sponsored noopener' : 'nofollow noopener');

/** "Patient Decision" FAQ for a single clinic, built automatically from its data */
export function clinicFaqs(c: Clinic): FAQ[] {
  const spec = getSpecialty(c.specialty);
  const techNames = c.tech.map((t) => t.name);
  const financing = c.financing.length
    ? `${c.name} lists these payment options: ${c.financing.join(', ')}. HSA/FSA eligibility depends on the procedure and your plan, so confirm with the clinic before booking.`
    : `${c.name} has not listed financing options. Contact the clinic to ask about payment plans.`;
  return [
    {
      q: `How much does ${spec.name.toLowerCase()} cost at ${c.name}?`,
      a: `${c.name} lists starting prices of: ${c.priceFrom}. These are estimates only; your final cost depends on your treatment plan, which the clinic confirms at your consultation.`,
    },
    {
      q: `Does ${c.name} offer financing?`,
      a: financing,
    },
    {
      q: `Does ${c.name} offer a free consultation?`,
      a: c.freeConsult
        ? `Yes. ${c.name} lists a free consultation. You can request one with the Book Consultation button or by contacting the clinic.`
        : `A free consultation is not listed for ${c.name}. Contact the clinic to ask about consultation fees and what they include.`,
    },
    {
      q: `What technology does ${c.name} use?`,
      a: `${c.name} lists the following: ${techNames.join(', ')}. Ask the clinic how each is used in your treatment plan.`,
    },
    {
      q: `Where is ${c.name} located?`,
      a: `${c.name} is located in ${addressLine(c)}.`,
    },
  ];
}
