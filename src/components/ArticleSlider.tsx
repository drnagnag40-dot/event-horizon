import { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Clock, User, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BlogArticle, MOCK_ARTICLES } from '@/data/blogArticles';

const categoryColors: Record<string, string> = {
  'Event Coverage': 'hsl(245, 80%, 67%)',
  'Recommendations': 'hsl(40, 90%, 60%)',
  'Industry News': 'hsl(190, 90%, 55%)',
  'Tips & Guides': 'hsl(330, 70%, 60%)',
};

export default function ArticleSlider() {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const articles = useMemo(() => {
    try {
      const stored = localStorage.getItem('admin-articles');
      const all: BlogArticle[] = stored ? JSON.parse(stored) : MOCK_ARTICLES;
      return all.filter((a) => a.isPublished);
    } catch {
      return MOCK_ARTICLES.filter((a) => a.isPublished);
    }
  }, []);

  const resetAutoplay = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setCurrent((c) => (c + 1) % articles.length);
    }, 6000);
  };

  useEffect(() => {
    resetAutoplay();
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [articles.length]);

  if (articles.length === 0) return null;

  const prev = () => { setCurrent((c) => (c - 1 + articles.length) % articles.length); resetAutoplay(); };
  const next = () => { setCurrent((c) => (c + 1) % articles.length); resetAutoplay(); };

  const article = articles[current];

  return (
    <section className="py-16 sm:py-20 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
              Latest Articles
            </h2>
            <p className="text-sm text-muted-foreground mt-1">Insights & coverage from the dental world</p>
          </div>
          <button
            onClick={() => navigate('/blog')}
            className="text-sm text-primary hover:text-primary/80 transition-colors flex items-center gap-1"
          >
            View all <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="relative group">
          {/* Card */}
          <div className="relative overflow-hidden rounded-2xl border border-border/30 bg-card">
            <AnimatePresence mode="wait">
              <motion.div
                key={article.id}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col sm:flex-row"
              >
                {/* Image */}
                <div className="sm:w-2/5 h-48 sm:h-64 bg-muted/30 flex-shrink-0 relative overflow-hidden">
                  {article.coverImage ? (
                    <img src={article.coverImage} alt={article.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-6xl font-display font-bold text-muted-foreground/10">
                        {article.title.charAt(0)}
                      </span>
                    </div>
                  )}
                  <span
                    className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider"
                    style={{
                      backgroundColor: `${categoryColors[article.category]}25`,
                      color: categoryColors[article.category],
                    }}
                  >
                    {article.category}
                  </span>
                </div>

                {/* Content */}
                <div className="flex-1 p-6 sm:p-8 flex flex-col justify-center">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-foreground mb-2 leading-snug">
                    {article.title}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                    {article.excerpt}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground mb-5">
                    <span className="flex items-center gap-1">
                      {article.authorAvatar ? (
                        <img src={article.authorAvatar} alt="" className="w-4 h-4 rounded-full object-cover" />
                      ) : (
                        <User className="w-3.5 h-3.5" />
                      )}
                      {article.author}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {article.readTimeMinutes} min read
                    </span>
                  </div>
                  <button
                    onClick={() => navigate(`/blog?article=${article.slug}`)}
                    className="self-start px-4 py-2 rounded-lg bg-primary/10 text-primary text-sm font-medium hover:bg-primary/20 transition-colors"
                  >
                    Read Article
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Nav arrows */}
          {articles.length > 1 && (
            <>
              <button
                onClick={prev}
                className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-background/80 border border-border/50 flex items-center justify-center text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={next}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-background/80 border border-border/50 flex items-center justify-center text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}

          {/* Dots */}
          {articles.length > 1 && (
            <div className="flex justify-center gap-1.5 mt-4">
              {articles.map((_, i) => (
                <button
                  key={i}
                  onClick={() => { setCurrent(i); resetAutoplay(); }}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === current ? 'w-6 bg-primary' : 'w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/50'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
