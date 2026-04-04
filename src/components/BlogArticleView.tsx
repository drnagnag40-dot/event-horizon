import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, User, Calendar, Tag, MapPin, ArrowRight, Share2, Link2, Check } from 'lucide-react';
import { format } from 'date-fns';
import { BlogArticle } from '@/data/blogArticles';
import { DentalEvent, MOCK_EVENTS } from '@/data/events';
import Navbar from '@/components/Navbar';
import Breadcrumbs from '@/components/Breadcrumbs';

interface Props {
  article: BlogArticle;
  onBack: () => void;
  onEventClick?: (eventId: string) => void;
}

// Simple markdown-ish renderer for headings, bold, italic, lists, blockquotes
function renderContent(content: string) {
  const lines = content.split('\n');
  const elements: JSX.Element[] = [];
  let key = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      elements.push(<div key={key++} className="h-3" />);
    } else if (trimmed.startsWith('### ')) {
      elements.push(
        <h3 key={key++} className="font-display text-lg font-bold text-foreground mt-6 mb-2">
          {trimmed.slice(4)}
        </h3>
      );
    } else if (trimmed.startsWith('## ')) {
      elements.push(
        <h2 key={key++} className="font-display text-xl font-bold text-foreground mt-8 mb-3">
          {trimmed.slice(3)}
        </h2>
      );
    } else if (/^\d+\.\s/.test(trimmed)) {
      elements.push(
        <li key={key++} className="text-muted-foreground ml-4 list-decimal">
          <span dangerouslySetInnerHTML={{ __html: formatInline(trimmed.replace(/^\d+\.\s/, '')) }} />
        </li>
      );
    } else if (trimmed.startsWith('- ')) {
      elements.push(
        <li key={key++} className="text-muted-foreground ml-4 list-disc">
          <span dangerouslySetInnerHTML={{ __html: formatInline(trimmed.slice(2)) }} />
        </li>
      );
    } else if (trimmed.startsWith('*') && trimmed.endsWith('*') && !trimmed.startsWith('**')) {
      elements.push(
        <p key={key++} className="text-sm italic text-muted-foreground/70 mt-4">
          {trimmed.slice(1, -1)}
        </p>
      );
    } else {
      elements.push(
        <p key={key++} className="text-muted-foreground leading-relaxed">
          <span dangerouslySetInnerHTML={{ __html: formatInline(trimmed) }} />
        </p>
      );
    }
  }

  return elements;
}

function formatInline(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong class="text-foreground font-semibold">$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');
}

export default function BlogArticleView({ article, onBack, onEventClick }: Props) {
  const [copied, setCopied] = useState(false);
  const categoryColors: Record<string, string> = {
    'Event Coverage': 'hsl(245, 80%, 67%)',
    'Recommendations': 'hsl(40, 90%, 60%)',
    'Industry News': 'hsl(190, 90%, 55%)',
    'Tips & Guides': 'hsl(330, 70%, 60%)',
  };

  const relatedEvents = useMemo(() => {
    if (!article.relatedEventIds?.length) return [];
    return article.relatedEventIds
      .map((id) => MOCK_EVENTS.find((e) => e.id === id))
      .filter(Boolean) as DentalEvent[];
  }, [article.relatedEventIds]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar onSearchClick={() => {}} onMapClick={() => {}} />

      <motion.article
        className="max-w-3xl mx-auto px-4 sm:px-6 pt-24 pb-20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Articles
        </button>

        {/* Category */}
        <span
          className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider mb-4"
          style={{
            backgroundColor: `${categoryColors[article.category]}20`,
            color: categoryColors[article.category],
          }}
        >
          {article.category}
        </span>

        <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-4 leading-tight">
          {article.title}
        </h1>

        {article.coverImage && (
          <div className="w-full rounded-2xl overflow-hidden mb-8 border border-border/30">
            <img
              src={article.coverImage}
              alt={article.title}
              className="w-full h-64 sm:h-80 object-cover"
            />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-8 pb-8 border-b border-border/50">
          <span className="flex items-center gap-1.5">
            {article.authorAvatar ? (
              <img src={article.authorAvatar} alt={article.author} className="w-6 h-6 rounded-full object-cover" />
            ) : (
              <User className="w-4 h-4" />
            )}
            {article.author}
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4" /> {format(new Date(article.publishedAt), 'MMMM d, yyyy')}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4" /> {article.readTimeMinutes} min read
          </span>
        </div>

        {/* Content */}
        <div className="prose-custom space-y-1">
          {renderContent(article.content)}
        </div>

        {/* Related Events */}
        {relatedEvents.length > 0 && (
          <div className="mt-12 pt-8 border-t border-border/50">
            <h3 className="font-display text-lg font-bold text-foreground mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" /> Related Events
            </h3>
            <div className="grid gap-3">
              {relatedEvents.map((event) => (
                <motion.button
                  key={event.id}
                  onClick={() => onEventClick?.(event.id)}
                  className="w-full text-left flex items-center gap-4 p-4 rounded-xl bg-muted/20 border border-border/30 hover:border-primary/30 hover:bg-muted/40 transition-all group"
                  whileHover={{ x: 4 }}
                >
                  {event.thumbnail && (
                    <img
                      src={event.thumbnail}
                      alt={event.title}
                      className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm text-foreground group-hover:text-primary transition-colors truncate">
                      {event.title}
                    </h4>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {format(new Date(event.date), 'MMM d, yyyy')}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {event.city}, {event.country}
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {/* Tags */}
        {article.tags.length > 0 && (
          <div className="mt-12 pt-6 border-t border-border/50">
            <div className="flex items-center gap-2 flex-wrap">
              <Tag className="w-4 h-4 text-muted-foreground" />
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-full text-xs bg-muted/50 text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Social Sharing */}
        <div className="mt-10 pt-6 border-t border-border/50">
          <div className="flex items-center gap-3">
            <Share2 className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground mr-1">Share</span>
            {[
              {
                label: 'Twitter',
                href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(window.location.href)}`,
                icon: (
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                ),
              },
              {
                label: 'LinkedIn',
                href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`,
                icon: (
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                ),
              },
              {
                label: 'WhatsApp',
                href: `https://wa.me/?text=${encodeURIComponent(article.title + ' ' + window.location.href)}`,
                icon: (
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                ),
              },
            ].map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Share on ${s.label}`}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-muted/40 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all"
              >
                {s.icon}
              </a>
            ))}
            <button
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              aria-label="Copy link"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-muted/40 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all"
            >
              {copied ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </motion.article>
    </div>
  );
}
