import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Save, UserCircle } from 'lucide-react';
import { BlogArticle, ARTICLE_CATEGORIES } from '@/data/blogArticles';
import { SingleImageUpload } from '@/components/admin/ImageUpload';

interface Props {
  article: BlogArticle | null;
  onSave: (article: BlogArticle) => void;
  onClose: () => void;
}

const generateSlug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 80);

export default function BlogEditorModal({ article, onSave, onClose }: Props) {
  const [title, setTitle] = useState(article?.title ?? '');
  const [excerpt, setExcerpt] = useState(article?.excerpt ?? '');
  const [content, setContent] = useState(article?.content ?? '');
  const [author, setAuthor] = useState(article?.author ?? '');
  const [category, setCategory] = useState<BlogArticle['category']>(article?.category ?? 'Event Coverage');
  const [tags, setTags] = useState(article?.tags.join(', ') ?? '');
  const [isPublished, setIsPublished] = useState(article?.isPublished ?? false);
  const [coverImage, setCoverImage] = useState(article?.coverImage ?? '');
  const [authorAvatar, setAuthorAvatar] = useState(article?.authorAvatar ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const readTime = Math.max(1, Math.ceil(content.split(/\s+/).length / 200));

    const saved: BlogArticle = {
      id: article?.id ?? `a${Date.now()}`,
      title: title.trim(),
      slug: article?.slug ?? generateSlug(title),
      excerpt: excerpt.trim(),
      content,
      coverImage: coverImage || '',
      author: author.trim() || 'Editorial Team',
      authorAvatar: authorAvatar || '',
      publishedAt: article?.publishedAt ?? new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      category,
      tags: tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      relatedEventIds: article?.relatedEventIds ?? [],
      isPublished,
      readTimeMinutes: readTime,
    };

    onSave(saved);
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-card border border-border p-6"
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-xl font-bold text-foreground">
            {article ? 'Edit Article' : 'New Article'}
          </h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted/40 text-muted-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Cover Image */}
          <SingleImageUpload
            label="Cover Image"
            value={coverImage || undefined}
            onChange={(url) => setCoverImage(url ?? '')}
          />

          {/* Title */}
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-muted/30 border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              placeholder="Article title..."
              required
            />
          </div>

          {/* Author + Avatar + Category */}
          <div className="grid grid-cols-[1fr_auto_1fr] gap-4 items-end">
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Author</label>
              <input
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-muted/30 border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                placeholder="Author name"
              />
            </div>
            <div className="w-20">
              <SingleImageUpload
                label="Avatar"
                value={authorAvatar || undefined}
                onChange={(url) => setAuthorAvatar(url ?? '')}
                icon={<UserCircle className="w-3.5 h-3.5" />}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as BlogArticle['category'])}
                className="w-full px-4 py-2.5 rounded-xl bg-muted/30 border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                {ARTICLE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Excerpt */}
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">Excerpt</label>
            <textarea
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              rows={2}
              className="w-full px-4 py-2.5 rounded-xl bg-muted/30 border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
              placeholder="Brief summary shown in article listings..."
            />
          </div>

          {/* Tags */}
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">Tags (comma-separated)</label>
            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-muted/30 border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              placeholder="Orthodontics, AI, Guide..."
            />
          </div>

          {/* Content */}
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">
              Content <span className="text-muted-foreground font-normal">(Markdown supported: ## headings, **bold**, *italic*, - lists)</span>
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={14}
              className="w-full px-4 py-3 rounded-xl bg-muted/30 border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-y font-mono leading-relaxed"
              placeholder="Write your article content here..."
              required
            />
          </div>

          {/* Published toggle + submit */}
          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="rounded border-border"
              />
              Publish immediately
            </label>
            <motion.button
              type="submit"
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-medium"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <Save className="w-4 h-4" /> {article ? 'Update' : 'Create'}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
