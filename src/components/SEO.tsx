import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';

interface SEOProps {
  title?: string;
  description?: string;
  canonical?: string;
  ogType?: string;
  ogImage?: string;
  noIndex?: boolean;
  jsonLd?: Record<string, any> | Record<string, any>[];
  keywords?: string;
  alternateLanguages?: { lang: string; url: string }[];
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
  section?: string;
}

const SITE_NAME = 'EventaDent';
const SITE_URL = 'https://eventadent.lovable.app';
const DEFAULT_OG_IMAGE = 'https://lovable.dev/opengraph-image-p98pqg.png';
const SUPPORTED_LANGS = ['en', 'fr', 'es', 'ar'];

export default function SEO({
  title,
  description,
  canonical,
  ogType = 'website',
  ogImage = DEFAULT_OG_IMAGE,
  noIndex = false,
  jsonLd,
  keywords,
  alternateLanguages,
  publishedTime,
  modifiedTime,
  author,
  section,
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

  // Generate hreflang alternates automatically if not provided
  const hreflangs = alternateLanguages ?? SUPPORTED_LANGS.map(lang => ({
    lang,
    url: `${canonicalUrl}${canonicalUrl.includes('?') ? '&' : '?'}lang=${lang}`,
  }));

  // Render JSON-LD (support single or array)
  const jsonLdArray = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [];

  return (
    <Helmet>
      <html lang={i18n.language} dir={i18n.language === 'ar' ? 'rtl' : 'ltr'} />
      <title>{fullTitle}</title>
      <meta name="description" content={safeDescription} />
      <meta name="keywords" content={defaultKeywords} />
      {noIndex ? (
        <meta name="robots" content="noindex,nofollow" />
      ) : (
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
      )}
      <link rel="canonical" href={canonicalUrl} />

      {/* Hreflang for international SEO */}
      {hreflangs.map(({ lang, url }) => (
        <link key={lang} rel="alternate" hrefLang={lang} href={url} />
      ))}
      <link rel="alternate" hrefLang="x-default" href={canonicalUrl} />

      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={safeDescription} />
      <meta property="og:type" content={ogType} />
      {ogImage && <meta property="og:image" content={ogImage} />}
      {ogImage && <meta property="og:image:width" content="1200" />}
      {ogImage && <meta property="og:image:height" content="630" />}
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content={ogLocaleMap[i18n.language] || 'en_US'} />
      {SUPPORTED_LANGS.filter(l => l !== i18n.language).map(l => (
        <meta key={l} property="og:locale:alternate" content={ogLocaleMap[l]} />
      ))}

      {/* Article-specific meta */}
      {ogType === 'article' && publishedTime && (
        <meta property="article:published_time" content={publishedTime} />
      )}
      {ogType === 'article' && modifiedTime && (
        <meta property="article:modified_time" content={modifiedTime} />
      )}
      {ogType === 'article' && author && (
        <meta property="article:author" content={author} />
      )}
      {ogType === 'article' && section && (
        <meta property="article:section" content={section} />
      )}

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content="@EventaDent" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={safeDescription} />
      {ogImage && <meta name="twitter:image" content={ogImage} />}

      {/* JSON-LD structured data */}
      {jsonLdArray.map((ld, i) => (
        <script key={i} type="application/ld+json">{JSON.stringify(ld)}</script>
      ))}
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
  image?: string;
  category?: string;
  registrationUrl?: string;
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
    ...(event.image && { image: [event.image] }),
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
      price: event.price.replace(/[^0-9.]/g, '') || '0',
      priceCurrency: 'USD',
      url: event.registrationUrl || 'https://eventadent.lovable.app',
      availability: event.attendees < event.maxAttendees
        ? 'https://schema.org/InStock'
        : 'https://schema.org/SoldOut',
      validFrom: new Date().toISOString(),
    },
    organizer: {
      '@type': 'Organization',
      name: 'EventaDent',
      url: 'https://eventadent.lovable.app',
    },
    ...(event.category && {
      about: {
        '@type': 'Thing',
        name: event.category,
      },
    }),
  };
}

export function articleJsonLd(article: {
  title: string;
  excerpt: string;
  author: string;
  publishedAt: string;
  updatedAt?: string;
  slug: string;
  coverImage?: string;
  category?: string;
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
    ...(article.updatedAt && { dateModified: article.updatedAt }),
    publisher: {
      '@type': 'Organization',
      name: 'EventaDent',
      url: 'https://eventadent.lovable.app',
      logo: {
        '@type': 'ImageObject',
        url: 'https://eventadent.lovable.app/favicon.png',
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://eventadent.lovable.app/blog?article=${article.slug}`,
    },
    ...(article.coverImage && { image: [article.coverImage] }),
    ...(article.category && { articleSection: article.category }),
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
      url: `https://eventadent.lovable.app/?event=${i + 1}`,
    })),
  };
}

/** FAQ Schema for AI-driven search (featured snippets, AI overviews) */
export function faqJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

/** Job Posting Schema */
export function jobPostingJsonLd(job: {
  title: string;
  company: string;
  location: string;
  country: string;
  description: string;
  salary?: string;
  type: string;
  postedAt: string;
  expiresAt: string;
  contactEmail: string;
}) {
  const employmentTypeMap: Record<string, string> = {
    'full-time': 'FULL_TIME',
    'part-time': 'PART_TIME',
    'contract': 'CONTRACTOR',
    'locum': 'TEMPORARY',
  };
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: job.description,
    datePosted: job.postedAt,
    validThrough: job.expiresAt,
    employmentType: employmentTypeMap[job.type] || 'FULL_TIME',
    hiringOrganization: {
      '@type': 'Organization',
      name: job.company,
      sameAs: 'https://eventadent.lovable.app',
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: job.location,
        addressCountry: job.country,
      },
    },
    ...(job.salary && {
      baseSalary: {
        '@type': 'MonetaryAmount',
        currency: 'USD',
        value: {
          '@type': 'QuantitativeValue',
          value: job.salary.replace(/[^0-9]/g, ''),
          unitText: 'YEAR',
        },
      },
    }),
  };
}

/** Person Schema for speakers */
export function speakerJsonLd(speaker: {
  name: string;
  title: string;
  bio: string;
  avatar?: string;
  specialty: string;
  socialLinks?: { linkedin?: string; twitter?: string; website?: string };
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: speaker.name,
    jobTitle: speaker.title,
    description: speaker.bio,
    ...(speaker.avatar && { image: speaker.avatar }),
    knowsAbout: speaker.specialty,
    ...(speaker.socialLinks?.website && { url: speaker.socialLinks.website }),
    sameAs: [
      speaker.socialLinks?.linkedin,
      speaker.socialLinks?.twitter,
      speaker.socialLinks?.website,
    ].filter(Boolean),
  };
}

/** CollectionPage schema for list pages */
export function collectionPageJsonLd(page: {
  name: string;
  description: string;
  url: string;
  itemCount: number;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: page.name,
    description: page.description,
    url: page.url,
    numberOfItems: page.itemCount,
    isPartOf: {
      '@type': 'WebSite',
      name: 'EventaDent',
      url: 'https://eventadent.lovable.app',
    },
  };
}
