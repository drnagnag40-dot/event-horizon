import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Globe, Calendar, ArrowRight, Map, Menu, X, Search, Sun, Moon, FileText, Users, Briefcase, Info, Bot } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from 'react-i18next';
import logoImg from '@/assets/logo.png';
import LanguageSwitcher from './LanguageSwitcher';

export default function Navbar({ onSearchClick, onMapClick, onLogoClick, onGetStartedClick }: { onSearchClick: () => void; onMapClick: () => void; onLogoClick?: () => void; onGetStartedClick?: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMenuOpen(false);
  };

  return (
    <motion.nav
      className="fixed top-0 left-0 right-0 z-40 glass-refract overflow-visible"
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ delay: 0.5, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
        <Link to="/" onClick={() => { onLogoClick?.(); }} className="flex items-center gap-2 cursor-pointer no-underline">
          <img src={logoImg} alt="EventaDent logo" className="w-8 h-8 rounded-lg object-cover" />
          <span className="font-display font-bold text-lg text-foreground">EventaDent</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6">
          <button onClick={() => scrollTo('timeline-section')} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <Globe className="w-4 h-4" /> {t('nav.explore')}
          </button>
          <button onClick={onMapClick} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <Map className="w-4 h-4" /> {t('nav.map')}
          </button>
          <Link to="/calendar" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <Calendar className="w-4 h-4" /> {t('nav.calendar')}
          </Link>
          <Link to="/blog" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <FileText className="w-4 h-4" /> {t('nav.blog')}
          </Link>
          <Link to="/speakers" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <Users className="w-4 h-4" /> {t('nav.speakers')}
          </Link>
          <Link to="/jobs" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <Briefcase className="w-4 h-4" /> {t('nav.jobs')}
          </Link>
          <Link to="/about" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <Info className="w-4 h-4" /> About
          </Link>
          <button onClick={onSearchClick} aria-label="Open search" className="text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-lg bg-muted/50 flex items-center gap-2">
            {t('nav.search')}
            <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">⌘K</kbd>
          </button>
          <LanguageSwitcher />
          <motion.button
            onClick={(e) => toggleTheme(e)}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="p-2 rounded-full glass hover:bg-muted/40 transition-colors"
            whileTap={{ scale: 0.9, rotate: 180 }}
            transition={{ duration: 0.3 }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={theme}
                initial={{ opacity: 0, rotate: -90, scale: 0.5 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 90, scale: 0.5 }}
                transition={{ duration: 0.2 }}
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-glow-gold" /> : <Moon className="w-4 h-4 text-primary" />}
              </motion.div>
            </AnimatePresence>
          </motion.button>
          <button onClick={onGetStartedClick} className="btn-magnetic text-primary-foreground px-5 py-2 rounded-full text-sm font-medium relative overflow-hidden flex items-center gap-1.5 no-underline">
            <span className="relative z-10 flex items-center gap-1.5">
              {t('nav.joinNow')} <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>

        {/* Mobile buttons */}
        <div className="flex md:hidden items-center gap-2">
          <LanguageSwitcher compact />
          <motion.button
            onClick={(e) => toggleTheme(e)}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="p-2.5 rounded-full glass hover:bg-muted/40 transition-colors"
            whileTap={{ scale: 0.9, rotate: 180 }}
            transition={{ duration: 0.3 }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={theme}
                initial={{ opacity: 0, rotate: -90, scale: 0.5 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 90, scale: 0.5 }}
                transition={{ duration: 0.2 }}
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-glow-gold" /> : <Moon className="w-4 h-4 text-primary" />}
              </motion.div>
            </AnimatePresence>
          </motion.button>
          <button onClick={onSearchClick} aria-label="Open search" className="p-2.5 rounded-full glass hover:bg-muted/40 transition-colors">
            <Search className="w-4 h-4 text-foreground" />
          </button>
          <button onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} className="p-2.5 rounded-full glass hover:bg-muted/40 transition-colors">
            {menuOpen ? <X className="w-4 h-4 text-foreground" /> : <Menu className="w-4 h-4 text-foreground" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="md:hidden border-t border-border glass-heavy"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
          >
            <div className="px-4 py-4 space-y-1">
              {[
                { icon: <Globe className="w-4 h-4" />, label: t('nav.explore'), onClick: () => scrollTo('timeline-section') },
                { icon: <Map className="w-4 h-4" />, label: t('nav.map'), onClick: () => { onMapClick(); setMenuOpen(false); } },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={item.onClick}
                  className="w-full flex items-center gap-3 text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-3 rounded-xl hover:bg-muted/20"
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
              <Link
                to="/calendar"
                onClick={() => setMenuOpen(false)}
                className="w-full flex items-center gap-3 text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-3 rounded-xl hover:bg-muted/20"
              >
                <Calendar className="w-4 h-4" /> {t('nav.calendar')}
              </Link>
              <Link
                to="/blog"
                onClick={() => setMenuOpen(false)}
                className="w-full flex items-center gap-3 text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-3 rounded-xl hover:bg-muted/20"
              >
                <FileText className="w-4 h-4" /> {t('nav.blog')}
              </Link>
              <Link
                to="/speakers"
                onClick={() => setMenuOpen(false)}
                className="w-full flex items-center gap-3 text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-3 rounded-xl hover:bg-muted/20"
              >
                <Users className="w-4 h-4" /> {t('nav.speakers')}
              </Link>
              <Link
                to="/jobs"
                onClick={() => setMenuOpen(false)}
                className="w-full flex items-center gap-3 text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-3 rounded-xl hover:bg-muted/20"
              >
                <Briefcase className="w-4 h-4" /> {t('nav.jobs')}
              </Link>
              <Link
                to="/about"
                onClick={() => setMenuOpen(false)}
                className="w-full flex items-center gap-3 text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-3 rounded-xl hover:bg-muted/20"
              >
                <Info className="w-4 h-4" /> About
              </Link>
              <Link
                to="/ai"
                onClick={() => setMenuOpen(false)}
                className="w-full flex items-center gap-3 text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-3 rounded-xl hover:bg-muted/20"
              >
                <Bot className="w-4 h-4" /> AI Assistant
              </Link>
              <div className="pt-2">
                <button onClick={() => { onGetStartedClick?.(); setMenuOpen(false); }} className="w-full btn-magnetic text-primary-foreground px-5 py-3 rounded-full text-sm font-medium relative overflow-hidden flex items-center justify-center gap-1.5 no-underline">
                  <span className="relative z-10 flex items-center gap-1.5">
                    {t('nav.joinNow')} <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
