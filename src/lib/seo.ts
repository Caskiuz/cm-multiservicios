import { contact, SITE_URL, site } from "@/content/site";
import type { Service } from "@/content/services";

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": ["HomeAndConstructionBusiness", "LocalBusiness"],
    "@id": `${SITE_URL}/#negocio`,
    name: site.name,
    url: SITE_URL,
    logo: `${SITE_URL}/brand/emblem.png`,
    image: `${SITE_URL}${site.ogImage}`,
    description: site.description,
    slogan: site.slogan,
    knowsAbout: [
      "Pintura",
      "Reparaciones",
      "Instalaciones",
      "Construcción",
    ],
    ...(contact.phone ? { telephone: contact.phone } : {}),
    ...(contact.email ? { email: contact.email } : {}),
    ...(contact.address ? { address: contact.address } : {}),
    ...(contact.serviceArea
      ? { areaServed: { "@type": "Place", name: contact.serviceArea } }
      : {}),
  };
}

export function serviceJsonLd(service: Service) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    serviceType: service.name,
    description: service.summary,
    url: `${SITE_URL}/servicios/${service.slug}`,
    provider: {
      "@type": "HomeAndConstructionBusiness",
      "@id": `${SITE_URL}/#negocio`,
      name: site.name,
      url: SITE_URL,
    },
    ...(contact.serviceArea
      ? { areaServed: { "@type": "Place", name: contact.serviceArea } }
      : {}),
  };
}

export function breadcrumbJsonLd(
  items: readonly { name: string; path: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}) {
  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}${path}` },
    openGraph: {
      title: `${title} | ${site.name}`,
      description,
      url: `${SITE_URL}${path}`,
      siteName: site.name,
      locale: site.locale,
      type: "website" as const,
      images: [
        {
          url: `${SITE_URL}${site.ogImage}`,
          width: 1200,
          height: 630,
          alt: `${site.name} — ${site.slogan}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image" as const,
      title: `${title} | ${site.name}`,
      description,
      images: [`${SITE_URL}${site.ogImage}`],
    },
  };
}
