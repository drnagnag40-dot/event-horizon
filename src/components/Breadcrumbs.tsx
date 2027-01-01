import { ChevronRight, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import { breadcrumbJsonLd } from '@/components/SEO';
import { Helmet } from 'react-helmet-async';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface Props {
  items: BreadcrumbItem[];
  className?: string;
}

export default function Breadcrumbs({ items, className = '' }: Props) {
  const allItems = [{ label: 'Home', href: '/' }, ...items];
  const jsonLd = breadcrumbJsonLd(
    allItems.map((item) => ({
      name: item.label,
      url: item.href ? `https://eventadent.lovable.app${item.href}` : '',
    }))
  );

  return (
    <>
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>
      <nav
        aria-label="Breadcrumb"
        className={`flex items-center gap-1 text-xs text-muted-foreground overflow-x-auto scrollbar-hide ${className}`}
      >
        <Link to="/" className="shrink-0 hover:text-foreground transition-colors" aria-label="Home">
          <Home className="w-3.5 h-3.5" />
        </Link>
        {items.map((item, i) => (
          <span key={i} className="flex items-center gap-1 shrink-0">
            <ChevronRight className="w-3 h-3 text-muted-foreground/50" />
            {item.href && i < items.length - 1 ? (
              <Link to={item.href} className="hover:text-foreground transition-colors whitespace-nowrap">
                {item.label}
              </Link>
            ) : (
              <span className="text-foreground font-medium truncate max-w-[200px]" aria-current="page">
                {item.label}
              </span>
            )}
          </span>
        ))}
      </nav>
    </>
  );
}
