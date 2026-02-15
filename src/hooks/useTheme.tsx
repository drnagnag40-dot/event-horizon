import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';

type Theme = 'dark' | 'light';

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: (e?: React.MouseEvent) => void;
}

const ThemeContext = createContext<ThemeContextValue>({ theme: 'dark', toggleTheme: () => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    const stored = localStorage.getItem('theme') as Theme | null;
    if (stored) return stored;
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.add('light');
    } else {
      root.classList.remove('light');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = useCallback((e?: React.MouseEvent) => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';

    // Get click origin for the ripple
    const x = e?.clientX ?? window.innerWidth / 2;
    const y = e?.clientY ?? 0;

    // Calculate the max radius needed to cover the entire viewport
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    // Check for View Transition API support
    if (document.startViewTransition) {
      document.startViewTransition(() => {
        setTheme(nextTheme);
      });
      // Apply custom clip-path style for the transition
      const style = document.createElement('style');
      style.textContent = `
        ::view-transition-new(root) {
          animation: none;
          clip-path: circle(0px at ${x}px ${y}px);
          animation: ripple-expand 0.7s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }
        ::view-transition-old(root) {
          animation: none;
          z-index: -1;
        }
        @keyframes ripple-expand {
          to { clip-path: circle(${maxRadius}px at ${x}px ${y}px); }
        }
      `;
      document.head.appendChild(style);
      // Clean up after animation
      setTimeout(() => style.remove(), 800);
    } else {
      // Fallback: create a manual ripple overlay
      const overlay = document.createElement('div');
      overlay.style.cssText = `
        position: fixed;
        top: 0; left: 0; right: 0; bottom: 0;
        z-index: 9999;
        pointer-events: none;
        clip-path: circle(0px at ${x}px ${y}px);
        background: ${nextTheme === 'light' ? 'hsl(220 16% 90%)' : 'hsl(220 30% 6%)'};
        transition: clip-path 0.7s cubic-bezier(0.4, 0, 0.2, 1);
      `;
      document.body.appendChild(overlay);

      // Trigger animation
      requestAnimationFrame(() => {
        overlay.style.clipPath = `circle(${maxRadius}px at ${x}px ${y}px)`;
      });

      // Apply theme mid-animation and remove overlay
      setTimeout(() => setTheme(nextTheme), 350);
      setTimeout(() => overlay.remove(), 750);
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
