import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  canonical?: string;
  ogType?: string;
  ogImage?: string;
  noIndex?: boolean;
  jsonLd?: Record<string, any>;
  keywords?: string;
}

const SITE_NAME = 'EventaDent';
const SITE_URL = 'https://eventadent.com';
const DEFAULT_DESCRIPTION =
  'Discover top dental conferences, workshops, and summits worldwide. EventaDent helps dental professionals find, compare, and register for the best events.';
const DEFAULT_OG_IMAGE = 'https://lovable.dev/opengraph-image-p98pqg.png';
const DEFAULT_KEYWORDS =
  'dental conferences, dental events, dentistry workshops, dental summits, orthodontics conferences, implant courses, dental CE, dental continuing education';

export default function SEO({
  title,
  description = DEFAULT_DESCRIPTION,
  canonical,
  ogType = 'website',
  ogImage = DEFAULT_OG_IMAGE,
  noIndex = false,
  jsonLd,
  keywords = DEFAULT_KEYWORDS,
}: SEOProps) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — Dental Events Reimagined`;
  const safeDescription = description.length > 160 ? description.slice(0, 157) + '...' : description;
  const canonicalUrl = canonical || SITE_URL;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={safeDescription} />
      <meta name="keywords" content={keywords} />
      {noIndex ? (
        <meta name="robots" content="noindex,nofollow" />
      ) : (
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
      )}
      <link rel="canonical" href={canonicalUrl} />

      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={safeDescription} />
      <meta property="og:type" content={ogType} />
      {ogImage && <meta property="og:image" content={ogImage} />}
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="en_US" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={safeDescription} />
      {ogImage && <meta name="twitter:image" content={ogImage} />}

      {/* JSON-LD Structured Data */}
      {jsonLd && (
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      )}
    </Helmet>
  );
}

/** Generate JSON-LD for an event */
export function eventJsonLd(event: {
  title: string;
  description: string;
  date: string;
  endDate?: string;
  location: string;
  city: string;
  country: string;
  price: string;
  attendees: number;
  maxAttendees: number;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title,
    description: event.description,
    startDate: event.date,
    endDate: event.endDate || event.date,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    location: {
      '@type': 'Place',
      name: event.location,
      address: {
        '@type': 'PostalAddress',
        addressLocality: event.city,
        addressCountry: event.country,
      },
    },
    offers: {
      '@type': 'Offer',
      price: event.price.replace(/[^0-9.]/g, ''),
      priceCurrency: 'USD',
      availability: event.attendees < event.maxAttendees
        ? 'https://schema.org/InStock'
        : 'https://schema.org/SoldOut',
    },
    organizer: {
      '@type': 'Organization',
      name: 'EventaDent',
      url: 'https://eventadent.com',
    },
  };
}

/** Generate JSON-LD for a blog article */
export function articleJsonLd(article: {
  title: string;
  excerpt: string;
  author: string;
  publishedAt: string;
  slug: string;
  coverImage?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    author: {
      '@type': 'Person',
      name: article.author,
    },
    datePublished: article.publishedAt,
    publisher: {
      '@type': 'Organization',
      name: 'EventaDent',
      url: 'https://eventadent.com',
    },
    mainEntityOfPage: `https://eventadent.com/blog?article=${article.slug}`,
    ...(article.coverImage && { image: article.coverImage }),
  };
}

/** Generate JSON-LD BreadcrumbList */
export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/** Generate JSON-LD for ItemList (event collection page) */
export function eventListJsonLd(events: { title: string; date: string; city: string; country: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: events.slice(0, 10).map((e, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: e.title,
      url: `https://eventadent.com/?event=${i + 1}`,
    })),
  };
}
