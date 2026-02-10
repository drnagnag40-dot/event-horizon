import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, User, Calendar, Tag, MapPin, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import { BlogArticle } from '@/data/blogArticles';
import { DentalEvent, MOCK_EVENTS } from '@/data/events';
import Navbar from '@/components/Navbar';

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
      </motion.article>
    </div>
  );
}
