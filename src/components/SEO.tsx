import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';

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
const DEFAULT_OG_IMAGE = 'https://lovable.dev/opengraph-image-p98pqg.png';

export default function SEO({
  title,
  description,
  canonical,
  ogType = 'website',
  ogImage = DEFAULT_OG_IMAGE,
  noIndex = false,
  jsonLd,
  keywords,
}: SEOProps) {
  const { t, i18n } = useTranslation();

  const defaultDescription = description ?? t('seo.defaultDescription');
  const defaultKeywords = keywords ?? t('seo.defaultKeywords');
  const fullTitle = title ? `${title} | ${SITE_NAME}` : t('seo.defaultTitle');
  const safeDescription = defaultDescription.length > 160 ? defaultDescription.slice(0, 157) + '...' : defaultDescription;
  const canonicalUrl = canonical || SITE_URL;

  const ogLocaleMap: Record<string, string> = {
    en: 'en_US',
    fr: 'fr_FR',
    es: 'es_ES',
    ar: 'ar_SA',
  };

  return (
    <Helmet>
      <html lang={i18n.language} dir={document.documentElement.dir || 'ltr'} />
      <title>{fullTitle}</title>
      <meta name="description" content={safeDescription} />
      <meta name="keywords" content={defaultKeywords} />
      {noIndex ? (
        <meta name="robots" content="noindex,nofollow" />
      ) : (
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
      )}
      <link rel="canonical" href={canonicalUrl} />

      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={safeDescription} />
      <meta property="og:type" content={ogType} />
      {ogImage && <meta property="og:image" content={ogImage} />}
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content={ogLocaleMap[i18n.language] || 'en_US'} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={safeDescription} />
      {ogImage && <meta name="twitter:image" content={ogImage} />}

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
