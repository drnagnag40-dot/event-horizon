import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Instagram, Twitter, Linkedin, Youtube, ArrowUpRight, Sparkles, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import footerMap from '@/assets/footer-worldmap.jpg';
import logoImg from '@/assets/logo.png';
import { addSubscriber } from '@/data/subscribers';
import { toast } from '@/hooks/use-toast';

const SOCIAL_LINKS = [
  { icon: Instagram, label: 'Instagram', href: '#' },
  { icon: Twitter, label: 'X / Twitter', href: '#' },
  { icon: Linkedin, label: 'LinkedIn', href: '#' },
  { icon: Youtube, label: 'YouTube', href: '#' },
];

export default function CinematicFooter() {
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const { t } = useTranslation();

  const FOOTER_LINKS = {
    [t('footer.discover')]: [t('footer.links.upcomingEvents'), t('footer.links.featuredSpeakers'), t('footer.links.categories'), t('footer.links.timeline')],
    [t('footer.company')]: [t('footer.links.aboutUs'), t('footer.links.careers'), t('footer.links.press'), t('footer.links.contact')],
    [t('footer.resources')]: [t('footer.links.blog'), t('footer.links.newsletter'), t('footer.links.helpCenter'), t('footer.links.privacyPolicy')],
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !firstName) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    const result = addSubscriber({
      email, firstName, lastName: '', professionalRole: 'Other',
      eventInterests: ['Conferences & Summits'], geographicInterest: 'Global Events',
      notificationFrequency: 'weekly',
    });
    setLoading(false);
    if (result.success) {
      setSubscribed(true);
      toast({ title: '🎉 Subscribed!', description: 'You\'ll receive curated dental event updates.' });
      setEmail(''); setFirstName('');
      setTimeout(() => setSubscribed(false), 4000);
    } else {
      toast({ title: 'Already subscribed', description: result.message, variant: 'destructive' });
    }
  };

  return (
    <footer className="relative overflow-hidden border-t border-border">
      {/* World map background */}
      <div className="absolute inset-0 pointer-events-none">
        <img src={footerMap} alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover opacity-[0.15]" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/40" />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
      </div>

      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-glow-accent/5 blur-[100px] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <motion.div
          className="py-16 sm:py-24 text-center"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs text-muted-foreground mb-6 tracking-widest uppercase">
            <Sparkles className="w-3 h-3 text-primary" />
            {t('footer.stayConnected')}
          </div>
          <h3 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold gradient-text mb-4">
            {t('footer.neverMiss')}
          </h3>
          <p className="text-muted-foreground text-sm sm:text-base max-w-md mx-auto mb-8">
            {t('footer.footerDesc')}
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-center gap-3 max-w-xl mx-auto" autoComplete="off">
            <div className="relative flex-1 w-full group">
              <input id="footer-email" name="footer-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t('footer.emailPlaceholder')} autoComplete="off"
                className="w-full px-5 py-3.5 rounded-full bg-card border border-border text-foreground text-sm placeholder:text-muted-foreground outline-none focus:border-primary/50 transition-colors" required />
            </div>
            <input id="footer-firstname" name="footer-firstname" type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder={t('footer.firstNamePlaceholder')} autoComplete="off"
              className="w-full sm:w-36 px-5 py-3.5 rounded-full bg-card border border-border text-foreground text-sm placeholder:text-muted-foreground outline-none focus:border-primary/50 transition-colors" required />
            <motion.button type="submit" disabled={loading}
              className="btn-magnetic px-6 py-3.5 rounded-full text-primary-foreground text-sm font-medium flex items-center gap-2 shrink-0 disabled:opacity-50 w-full sm:w-auto justify-center"
              whileTap={{ scale: 0.95 }}
            >
              <span className="relative z-10 flex items-center gap-2">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : subscribed ? t('footer.subscribed') : (<>{t('footer.subscribe')} <Send className="w-3.5 h-3.5" /></>)}
              </span>
            </motion.button>
          </form>
        </motion.div>

        <motion.div
          className="grid grid-cols-2 sm:grid-cols-4 gap-8 sm:gap-12 pb-12 border-t border-border/50 pt-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {Object.entries(FOOTER_LINKS).map(([section, links]) => (
            <div key={section}>
              <h4 className="font-display text-xs font-bold tracking-[0.2em] uppercase text-foreground mb-4">{section}</h4>
              <ul className="space-y-2.5">
                {links.map((link) => {
                  const aboutLabel = t('footer.links.aboutUs');
                  const blogLabel = t('footer.links.blog');
                  const isAbout = link === aboutLabel;
                  const isBlog = link === blogLabel;
                  const linkTo = isAbout ? '/about' : isBlog ? '/blog' : undefined;

                  return (
                    <li key={link}>
                      {linkTo ? (
                        <Link to={linkTo} className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-300 flex items-center gap-1 group/link">
                          {link}
                          <ArrowUpRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover/link:opacity-100 group-hover/link:translate-x-0 transition-all duration-300" />
                        </Link>
                      ) : (
                        <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-300 flex items-center gap-1 group/link">
                          {link}
                          <ArrowUpRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover/link:opacity-100 group-hover/link:translate-x-0 transition-all duration-300" />
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          <div>
            <h4 className="font-display text-xs font-bold tracking-[0.2em] uppercase text-foreground mb-4">{t('footer.followUs')}</h4>
            <div className="flex flex-wrap gap-3">
              {SOCIAL_LINKS.map(({ icon: Icon, label, href }) => (
                <motion.a key={label} href={href} aria-label={label}
                  className="w-10 h-10 rounded-full glass flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/30 transition-all duration-300"
                  whileHover={{ scale: 1.15, y: -2 }} whileTap={{ scale: 0.9 }}
                >
                  <Icon className="w-4 h-4" />
                </motion.a>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-4 leading-relaxed">{t('footer.joinCommunity')}</p>
          </div>
        </motion.div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-8 border-t border-border/30">
          <div className="flex items-center gap-2">
            <img src={logoImg} alt="EventaDent logo" className="w-6 h-6 rounded-md object-cover" />
            <span className="font-display text-sm font-bold text-foreground">EventaDent</span>
          </div>
          <p className="text-xs text-muted-foreground text-center">{t('footer.copyright')}</p>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors">{t('footer.terms')}</a>
            <a href="#" className="hover:text-foreground transition-colors">{t('footer.privacy')}</a>
            <a href="#" className="hover:text-foreground transition-colors">{t('footer.cookies')}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
