import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit, Trash2, Eye, EyeOff, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { BlogArticle, ARTICLE_CATEGORIES } from '@/data/blogArticles';
import BlogEditorModal from '@/components/admin/BlogEditorModal';
import { toast } from '@/hooks/use-toast';

interface Props {
  articles: BlogArticle[];
  onUpdate: (articles: BlogArticle[]) => void;
}

export default function BlogManager({ articles, onUpdate }: Props) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<BlogArticle | null>(null);

  const handleAdd = () => {
    setEditingArticle(null);
    setEditorOpen(true);
  };

  const handleEdit = (article: BlogArticle) => {
    setEditingArticle(article);
    setEditorOpen(true);
  };

  const handleSave = (article: BlogArticle) => {
    if (editingArticle) {
      onUpdate(articles.map((a) => (a.id === article.id ? article : a)));
      toast({ title: 'Article updated', description: `"${article.title}" saved.` });
    } else {
      onUpdate([article, ...articles]);
      toast({ title: 'Article created', description: `"${article.title}" has been created.` });
    }
    setEditorOpen(false);
    setEditingArticle(null);
  };

  const handleDelete = (id: string) => {
    const article = articles.find((a) => a.id === id);
    onUpdate(articles.filter((a) => a.id !== id));
    toast({ title: 'Article deleted', description: `"${article?.title}" removed.`, variant: 'destructive' });
  };

  const togglePublish = (id: string) => {
    onUpdate(
      articles.map((a) =>
        a.id === id ? { ...a, isPublished: !a.isPublished } : a
      )
    );
  };

  return (
    <div className="rounded-2xl border border-border/50 bg-card p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <FileText className="w-5 h-5 text-primary" />
          <h2 className="font-display text-lg font-bold text-foreground">Blog Articles</h2>
          <span className="text-xs text-muted-foreground px-2 py-0.5 rounded-full bg-muted/50">
            {articles.length} articles
          </span>
        </div>
        <motion.button
          onClick={handleAdd}
          className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
        >
          <Plus className="w-4 h-4" /> New Article
        </motion.button>
      </div>

      {articles.length === 0 ? (
        <p className="text-center text-muted-foreground py-12 text-sm">
          No articles yet. Create your first article!
        </p>
      ) : (
        <div className="space-y-3">
          {articles.map((article) => (
            <motion.div
              key={article.id}
              layout
              className="flex items-center gap-4 p-4 rounded-xl bg-muted/20 border border-border/30 hover:border-border/60 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase"
                    style={{
                      backgroundColor: article.isPublished ? 'hsl(160, 70%, 50%, 0.15)' : 'hsl(var(--muted))',
                      color: article.isPublished ? 'hsl(160, 70%, 50%)' : 'hsl(var(--muted-foreground))',
                    }}
                  >
                    {article.isPublished ? 'Published' : 'Draft'}
                  </span>
                  <span className="text-[10px] text-muted-foreground px-1.5 py-0.5 rounded bg-muted/50">
                    {article.category}
                  </span>
                </div>
                <h3 className="font-medium text-sm text-foreground truncate">{article.title}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {article.author} · {format(new Date(article.publishedAt), 'MMM d, yyyy')} · {article.readTimeMinutes} min
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => togglePublish(article.id)}
                  className="p-2 rounded-lg hover:bg-muted/40 transition-colors text-muted-foreground hover:text-foreground"
                  title={article.isPublished ? 'Unpublish' : 'Publish'}
                >
                  {article.isPublished ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => handleEdit(article)}
                  className="p-2 rounded-lg hover:bg-muted/40 transition-colors text-muted-foreground hover:text-foreground"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(article.id)}
                  className="p-2 rounded-lg hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {editorOpen && (
          <BlogEditorModal
            article={editingArticle}
            onSave={handleSave}
            onClose={() => { setEditorOpen(false); setEditingArticle(null); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
