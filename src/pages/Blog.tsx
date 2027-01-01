import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Clock, User, Tag, ChevronRight, Calendar, Search, ArrowRight, Rss, Copy, Check } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { format } from 'date-fns';
import { BlogArticle, MOCK_ARTICLES, ARTICLE_CATEGORIES } from '@/data/blogArticles';
import { SponsoredAd, DEFAULT_ADS } from '@/data/sponsoredAds';
import BlogArticleView from '@/components/BlogArticleView';
import Navbar from '@/components/Navbar';
import AdBanner from '@/components/AdBanner';
import RotatingAdSlot from '@/components/RotatingAdSlot';
import SEO, { articleJsonLd, breadcrumbJsonLd, collectionPageJsonLd } from '@/components/SEO';
import { supabase } from '@/integrations/supabase/client';

const categoryColors: Record<string, string> = {
  'Event Coverage': 'hsl(245, 80%, 67%)',
  'Recommendations': 'hsl(40, 90%, 60%)',
  'Industry News': 'hsl(190, 90%, 55%)',
  'Tips & Guides': 'hsl(330, 70%, 60%)',
};

const Blog = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const articleSlug = searchParams.get('article');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [aiArticles, setAiArticles] = useState<BlogArticle[]>([]);
  const [copied, setCopied] = useState(false);
  const feedUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/blog-feed`;

  const copyFeedUrl = async () => {
    try {
      await navigator.clipboard.writeText(feedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  // Load AI-generated posts from Lovable Cloud so ai-blog-writer output appears in the feed.
  useEffect(() => {
    supabase
      .from('generated_blog_posts')
      .select('id, title, slug, excerpt, content_md, cover_image_url, tags, published_at, created_at')
      .eq('status', 'published')
      .order('published_at', { ascending: false, nullsFirst: false })
      .limit(50)
      .then(({ data }) => {
        if (!data) return;
        const mapped: BlogArticle[] = data.map((p: any) => ({
          id: p.id,
          title: p.title,
          slug: p.slug,
          excerpt: p.excerpt ?? '',
          content: p.content_md ?? '',
          coverImage: p.cover_image_url ?? '',
          author: 'EventaDent AI',
          authorAvatar: '',
          publishedAt: p.published_at ?? p.created_at,
          category: 'Industry News',
          tags: p.tags ?? [],
          relatedEventIds: [],
          isPublished: true,
          readTimeMinutes: Math.max(3, Math.round((p.content_md?.length ?? 800) / 900)),
        }));
        setAiArticles(mapped);
      });
  }, []);

  const articles = useMemo(() => {
    let base: BlogArticle[] = MOCK_ARTICLES.filter((a) => a.isPublished);
    try {
      const stored = localStorage.getItem('admin-articles');
      if (stored) {
        const parsed: BlogArticle[] = JSON.parse(stored);
        base = parsed.filter((a) => a.isPublished);
      }
    } catch {}
    // Merge AI-generated posts, avoiding slug collisions.
    const seen = new Set(base.map((a) => a.slug));
    const merged = [...aiArticles.filter((a) => !seen.has(a.slug)), ...base];
    return merged.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  }, [aiArticles]);

  // Load sponsored ads for blog slots
  const blogAds = useMemo(() => {
    let ads: SponsoredAd[] = DEFAULT_ADS;
    try {
      const stored = localStorage.getItem('admin-sponsored-ads');
      if (stored) ads = JSON.parse(stored);
    } catch {}
    const now = new Date().toISOString().split('T')[0];
    return ads.filter((ad) => {
      if (!ad.isActive) return false;
      if (ad.startDate && ad.startDate > now) return false;
      if (ad.endDate && ad.endDate < now) return false;
      return ad.slotId === 'blog-top' || ad.slotId === 'blog-inline';
    });
  }, []);

  const topAds = blogAds.filter((a) => a.slotId === 'blog-top');
  const inlineAds = blogAds.filter((a) => a.slotId === 'blog-inline');

  const filteredArticles = useMemo(() => {
    let result = articles;
    if (selectedCategory) result = result.filter((a) => a.category === selectedCategory);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.excerpt.toLowerCase().includes(q) ||
          a.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return result.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  }, [articles, selectedCategory, searchQuery]);

  const selectedArticle = articleSlug ? articles.find((a) => a.slug === articleSlug) : null;

  if (selectedArticle) {
    return (
      <>
        <SEO
          title={selectedArticle.title}
          description={selectedArticle.excerpt}
          canonical={`https://eventadent.lovable.app/blog?article=${selectedArticle.slug}`}
          ogType="article"
          ogImage={selectedArticle.coverImage}
          publishedTime={selectedArticle.publishedAt}
          modifiedTime={selectedArticle.updatedAt}
          author={selectedArticle.author}
          section={selectedArticle.category}
          jsonLd={[
            articleJsonLd(selectedArticle),
            breadcrumbJsonLd([
              { name: 'Home', url: 'https://eventadent.lovable.app' },
              { name: 'Blog', url: 'https://eventadent.lovable.app/blog' },
              { name: selectedArticle.title, url: `https://eventadent.lovable.app/blog?article=${selectedArticle.slug}` },
            ]),
          ]}
        />
        <BlogArticleView
          article={selectedArticle}
          onBack={() => setSearchParams({})}
          onEventClick={(eventId) => navigate(`/?event=${eventId}`)}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Dental Blog — Event News, Tips & Industry Insights"
        description="In-depth guides, recommendations, and expert coverage of dental conferences, CE credits, and industry trends for dental professionals."
        canonical="https://eventadent.lovable.app/blog"
        keywords="dental blog, dental event news, dental conference tips, dental industry insights, dental CE guides"
        jsonLd={[
          collectionPageJsonLd({ name: 'EventaDent Blog', description: 'Dental event news, tips and industry insights', url: 'https://eventadent.lovable.app/blog', itemCount: articles.length }),
          breadcrumbJsonLd([{ name: 'Home', url: 'https://eventadent.lovable.app' }, { name: 'Blog', url: 'https://eventadent.lovable.app/blog' }]),
        ]}
      />
      <Helmet>
        <link rel="alternate" type="application/rss+xml" title="EventaDent Blog RSS" href={feedUrl} />
      </Helmet>
      <Navbar onSearchClick={() => {}} onMapClick={() => {}} />

      {/* Hero */}
      <header className="pt-24 pb-12 px-4 sm:px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
        <div className="max-w-4xl mx-auto relative">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Events
          </Link>
          <motion.h1
            className="font-display text-4xl sm:text-5xl font-bold gradient-text mb-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Event News & Insights
          </motion.h1>
          <motion.p
            className="text-lg text-muted-foreground max-w-2xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            In-depth coverage, recommendations, and guides for the dental conference world.
          </motion.p>
          <motion.div
            className="mt-6 flex flex-wrap items-center gap-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <a
              href={feedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-card spring inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-foreground"
              aria-label="Subscribe to the EventaDent blog RSS feed"
            >
              <Rss className="w-4 h-4 text-primary" /> Subscribe via RSS
            </a>
            <button
              onClick={copyFeedUrl}
              className="glass-card press inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Copy the RSS feed link"
            >
              {copied ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy feed link'}
            </button>
          </motion.div>
        </div>
      </header>

      {/* Top Ad Banner */}
      {topAds.length > 0 && (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 mb-6">
          <RotatingAdSlot ads={topAds} />
        </div>
      )}

      {/* Filters */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 mb-8">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-card border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                !selectedCategory ? 'bg-primary text-primary-foreground' : 'bg-muted/50 text-muted-foreground hover:text-foreground'
              }`}
            >
              All
            </button>
            {ARTICLE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  selectedCategory === cat ? 'bg-primary text-primary-foreground' : 'bg-muted/50 text-muted-foreground hover:text-foreground'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Article Grid */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 pb-20">
        <AnimatePresence mode="popLayout">
          {filteredArticles.length === 0 ? (
            <motion.p
              className="text-center text-muted-foreground py-16"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              No articles found.
            </motion.p>
          ) : (
            <div className="space-y-6">
              {filteredArticles.map((article, i) => (
                <React.Fragment key={article.id}>
                  <motion.article
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ delay: i * 0.05 }}
                    className="group"
                  >
                    <button
                      onClick={() => setSearchParams({ article: article.slug })}
                      className="w-full text-left rounded-2xl bg-card border border-border/50 overflow-hidden hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5"
                    >
                      {article.coverImage && (
                        <div className="w-full h-48 sm:h-56 overflow-hidden">
                          <img
                            src={article.coverImage}
                            alt={article.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                      )}
                      <div className="flex items-start gap-4 p-5 sm:p-6">
                        <div className="flex-1 min-w-0">
                          {/* Category badge */}
                          <span
                            className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mb-3"
                            style={{
                              backgroundColor: `${categoryColors[article.category]}20`,
                              color: categoryColors[article.category],
                            }}
                          >
                            {article.category}
                          </span>

                          <h2 className="font-display text-lg sm:text-xl font-bold text-foreground group-hover:text-primary transition-colors mb-2 line-clamp-2">
                            {article.title}
                          </h2>

                          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{article.excerpt}</p>

                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1.5">
                              {article.authorAvatar ? (
                                <img src={article.authorAvatar} alt={article.author} className="w-4 h-4 rounded-full object-cover" />
                              ) : (
                                <User className="w-3 h-3" />
                              )}
                              {article.author}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" /> {format(new Date(article.publishedAt), 'MMM d, yyyy')}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {article.readTimeMinutes} min read
                            </span>
                          </div>
                        </div>

                        <div className="hidden sm:flex items-center self-center text-muted-foreground group-hover:text-primary transition-colors">
                          <ArrowRight className="w-5 h-5" />
                        </div>
                      </div>
                    </button>
                  </motion.article>

                  {/* Inline ad after every 2nd article */}
                  {inlineAds.length > 0 && (i + 1) % 2 === 0 && i < filteredArticles.length - 1 && (
                    <div className="py-2">
                      <AdBanner
                        slotId={inlineAds[(Math.floor(i / 2)) % inlineAds.length].slotId}
                        layout={inlineAds[(Math.floor(i / 2)) % inlineAds.length].layout}
                        headline={inlineAds[(Math.floor(i / 2)) % inlineAds.length].headline}
                        subtitle={inlineAds[(Math.floor(i / 2)) % inlineAds.length].subtitle}
                        cta={inlineAds[(Math.floor(i / 2)) % inlineAds.length].cta}
                        href={inlineAds[(Math.floor(i / 2)) % inlineAds.length].href}
                        imageUrl={inlineAds[(Math.floor(i / 2)) % inlineAds.length].imageUrl}
                        adType={inlineAds[(Math.floor(i / 2)) % inlineAds.length].adType}
                        adsenseClient={inlineAds[(Math.floor(i / 2)) % inlineAds.length].adsenseClient}
                        adsenseSlot={inlineAds[(Math.floor(i / 2)) % inlineAds.length].adsenseSlot}
                        adsenseFormat={inlineAds[(Math.floor(i / 2)) % inlineAds.length].adsenseFormat}
                      />
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default Blog;
