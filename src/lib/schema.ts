import { SITE, getLocation, getSpecialty, type Clinic, type FAQ } from './data';

export const abs = (path: string) => new URL(path, SITE.url).href;

export function faqSchema(faqs: FAQ[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

export function itemListSchema(name: string, items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      url: abs(it.path),
    })),
  };
}

export function breadcrumbSchema(crumbs: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: abs(c.path),
    })),
  };
}

export function clinicSchema(c: Clinic) {
  const spec = getSpecialty(c.specialty);
  const loc = getLocation(c.location);
  return {
    '@context': 'https://schema.org',
    '@type': c.specialty === 'robotic-dental-implants' ? 'Dentist' : 'MedicalClinic',
    '@id': `${abs(`/clinic/${c.slug}`)}#clinic`,
    name: c.name,
    description: c.description,
    url: abs(`/clinic/${c.slug}`),
    ...(c.website ? { sameAs: [c.website] } : {}),
    ...(c.phone ? { telephone: c.phone } : {}),
    address: {
      '@type': 'PostalAddress',
      ...(c.address ? { streetAddress: c.address } : {}),
      addressLocality: c.city,
      addressRegion: 'TX',
      ...(c.zip ? { postalCode: c.zip } : {}),
      addressCountry: 'US',
    },
    areaServed: { '@type': 'City', name: loc.label },
    knowsAbout: [spec.name, ...c.tech.map((t) => t.name)],
    ...(c.financing.length ? { paymentAccepted: c.financing.join(', ') } : {}),
  };
}

export function websiteSchema() {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE.name,
      url: SITE.url,
      description: SITE.tagline,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: SITE.name,
      url: SITE.url,
      email: SITE.email,
    },
  ];
}
