# AI Development Guide — EventaDent

> **Last updated:** 2026-02-13
> This document is the single source of truth for any AI agent working on this codebase.

---

## 1. Project Overview

**EventaDent** is an immersive dental events discovery platform. It allows dental professionals to browse, search, filter, and explore dental conferences and events worldwide through an interactive 3D globe, timeline calendar, event cards with physics-based animations, and a blog section. It also includes a full admin dashboard for managing events, sponsored ads, and blog articles.

The application is **strictly frontend-only** — all data persistence uses `localStorage`. There is no backend, database, or external API. It is designed for static hosting (e.g., Hostinger).

---

## 2. Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 + TypeScript |
| Build tool | Vite (SWC plugin) |
| Styling | Tailwind CSS + CSS custom properties (HSL design tokens in `index.css`) |
| UI Components | shadcn/ui (Radix primitives) |
| 3D Visualization | React Three Fiber + Three.js + @react-three/drei |
| Animations | Framer Motion |
| Routing | React Router DOM v6 |
| Data fetching | TanStack React Query (configured but data is local) |
| Charts | Recharts |
| Drag & Drop | @dnd-kit (core, sortable, modifiers, utilities) |
| Forms | React Hook Form + Zod |
| Date utilities | date-fns |
| Carousel | Embla Carousel |
| Toasts | sonner + shadcn toast |
| Drawer | vaul |

---

## 3. Project Structure

```
├── public/                    # Static assets served as-is
│   ├── earth-texture.jpg      # Texture for the 3D globe
│   ├── favicon.ico
│   ├── placeholder.svg
│   └── robots.txt
├── src/
│   ├── assets/                # Imported assets (bundled by Vite)
│   │   ├── ads/               # Default sponsored ad images (3 images)
│   │   ├── blog/              # Blog article cover images (4 images)
│   │   ├── thumbnails/        # Event category thumbnail images (6 images)
│   │   └── footer-worldmap.jpg
│   ├── components/
│   │   ├── ui/                # shadcn/ui primitives (DO NOT manually edit)
│   │   ├── admin/             # Admin dashboard sub-components
│   │   │   ├── AddEventModal.tsx
│   │   │   ├── AdminEventTable.tsx
│   │   │   ├── AdminStatsCards.tsx
│   │   │   ├── AdminTrafficCharts.tsx
│   │   │   ├── AdAnalyticsCharts.tsx
│   │   │   ├── BlogEditorModal.tsx
│   │   │   ├── BlogManager.tsx
│   │   │   ├── DeleteConfirmDialog.tsx
│   │   │   ├── ImageUpload.tsx
│   │   │   ├── ImportEventsModal.tsx
│   │   │   ├── SponsoredAdFormModal.tsx
│   │   │   └── SponsoredContentManager.tsx
│   │   ├── AdBanner.tsx       # Single ad display
│   │   ├── ArticleSlider.tsx  # Blog article carousel on homepage
│   │   ├── BlogArticleView.tsx # Full article reader
│   │   ├── CinematicFooter.tsx # Animated footer with world map
│   │   ├── EventCards.tsx     # Animated event card grid (holographic/liquid/portal styles)
│   │   ├── EventDetailModal.tsx # Event detail overlay
│   │   ├── EventMarquee.tsx   # Scrolling marquee of events
│   │   ├── GlobeScene.tsx     # React Three Fiber 3D globe
│   │   ├── HeroSection.tsx    # Landing hero with CTA
│   │   ├── Lightbox.tsx       # Image lightbox/gallery viewer
│   │   ├── LoadingSkeleton.tsx # Initial loading animation
│   │   ├── MapView.tsx        # Full-screen interactive 3D globe map
│   │   ├── Navbar.tsx         # Main navigation bar
│   │   ├── NavLink.tsx        # Navigation link helper
│   │   ├── RotatingAdSlot.tsx # Multi-ad rotation with transitions
│   │   ├── SearchFilter.tsx   # Command palette search (⌘K)
│   │   ├── TagBubbles.tsx     # Category tag filter bubbles
│   │   └── TimelineCalendar.tsx # Visual timeline of events
│   ├── data/
│   │   ├── blogArticles.ts    # Blog article types & mock data (4 articles)
│   │   ├── events.ts          # DentalEvent interface & 25+ mock events
│   │   ├── eventThumbnails.ts # Thumbnail mapping for event categories
│   │   └── sponsoredAds.ts    # SponsoredAd interface & 3 default ads
│   ├── hooks/
│   │   ├── use-mobile.tsx     # Responsive breakpoint hook
│   │   ├── use-toast.ts       # Toast notification hook (shadcn)
│   │   ├── useFavorites.ts    # Favorite events (localStorage-backed)
│   │   └── useTheme.tsx       # Dark/light theme context + toggle
│   ├── lib/
│   │   └── utils.ts           # Tailwind merge utility (cn)
│   ├── pages/
│   │   ├── Index.tsx          # Homepage — orchestrates all sections
│   │   ├── AdminDashboard.tsx # Admin panel for events, ads, blog
│   │   ├── Blog.tsx           # Blog listing + article viewer
│   │   └── NotFound.tsx       # 404 page
│   ├── test/
│   │   ├── setup.ts           # Vitest setup
│   │   └── example.test.ts    # Example test
│   ├── App.tsx                # Root component with providers & routes
│   ├── App.css                # (minimal)
│   ├── index.css              # Design tokens, glass effects, glow utilities
│   ├── main.tsx               # Entry point
│   └── vite-env.d.ts          # Vite type declarations
├── tailwind.config.ts         # Tailwind theme extensions & custom animations
├── vite.config.ts             # Vite config with path aliases
├── vitest.config.ts           # Vitest configuration
├── tsconfig.json              # TypeScript config
├── components.json            # shadcn/ui configuration
└── AI_DEVELOPMENT_GUIDE.md    # This file
```

---

## 4. Key Components

### Public-Facing (Homepage)

| Component | Purpose |
|-----------|---------|
| `HeroSection` | Landing section with animated CTA and search/map buttons |
| `TagBubbles` | Floating category filter tags with physics-style animation |
| `EventCards` | Grid of events with 3 card styles: holographic, liquid, portal |
| `EventMarquee` | Infinite-scroll marquee showcasing events horizontally |
| `TimelineCalendar` | Visual timeline showing events chronologically |
| `ArticleSlider` | Embla carousel displaying blog articles with cover images |
| `SearchFilter` | Command-palette search overlay (triggered by ⌘K) |
| `MapView` | Full-screen 3D globe with event markers (React Three Fiber) |
| `GlobeScene` | The actual Three.js globe scene rendered inside MapView |
| `EventDetailModal` | Detailed event view with gallery, speakers, registration info |
| `RotatingAdSlot` | Multi-ad rotator with configurable transitions (fade/slide/flip) |
| `CinematicFooter` | Animated footer with world map background |
| `Navbar` | Fixed navigation with search, map, theme toggle, blog link |

### Admin Dashboard

| Component | Purpose |
|-----------|---------|
| `AdminStatsCards` | KPI cards (total events, attendees, featured count, etc.) |
| `AdminTrafficCharts` | Simulated analytics charts (Recharts) |
| `AdminEventTable` | Sortable, searchable, bulk-selectable event table with drag-and-drop reordering |
| `AddEventModal` | Form modal for creating/editing events (React Hook Form + Zod) |
| `DeleteConfirmDialog` | Confirmation dialog for event deletion |
| `ImportEventsModal` | Import events from JSON/CSV |
| `SponsoredContentManager` | CRUD for sponsored ads with slot assignment |
| `SponsoredAdFormModal` | Form for creating/editing individual ads |
| `BlogManager` | CRUD for blog articles |
| `BlogEditorModal` | Markdown editor for blog content |
| `ImageUpload` | Image upload component (stores as base64 data URLs) |
| `AdAnalyticsCharts` | Ad performance charts (simulated data) |

---

## 5. State Management

**No external state library is used.** State management relies on:

1. **React Context API** — `ThemeProvider` (in `useTheme.tsx`) provides dark/light theme toggling app-wide.
2. **Component-level `useState`** — Each page manages its own state locally.
3. **`localStorage`** — All persistent data is stored in localStorage:
   - `admin-events` — Events managed by admin
   - `admin-ads` — Sponsored ads managed by admin
   - `admin-articles` — Blog articles managed by admin
   - `dental-events-favorites` — User's favorited events
   - `theme` — Current theme preference (`dark` | `light`)
4. **URL search params** — Blog article selection uses `?article=<slug>` query params.
5. **TanStack React Query** — Configured in `App.tsx` but currently unused (available for future API integration).

---

## 6. Routing

| Route | Page Component | Description |
|-------|---------------|-------------|
| `/` | `Index` | Homepage with all sections |
| `/blog` | `Blog` | Blog listing; `?article=<slug>` shows article detail |
| `/admin` | `AdminDashboard` | Admin panel (no auth gate) |
| `*` | `NotFound` | 404 catch-all |

**Important:** The admin dashboard has **no authentication**. It is publicly accessible at `/admin`.

---

## 7. API Integration

**There are no external API integrations.** The application is entirely self-contained:

- All event data comes from `src/data/events.ts` (25+ mock events with geo-coordinates)
- Blog articles come from `src/data/blogArticles.ts` (4 articles with markdown content)
- Sponsored ads come from `src/data/sponsoredAds.ts` (3 default ads)
- Admin modifications are persisted to `localStorage` and read back on page load
- User-uploaded images (event thumbnails, galleries, ad images) are stored as **base64 data URLs** in localStorage
- Analytics/traffic data shown in admin is **simulated** (not real)

---

## 8. Styling Approach

### Design System

All colors are defined as **HSL CSS custom properties** in `src/index.css` and consumed via Tailwind:

- **Dark mode** (default): `:root` block — deep navy/purple palette
- **Light mode**: `.light` class on `<html>` — clean, bright palette
- Theme toggling adds/removes the `.light` class via `useTheme` hook

### Key Tokens

| Token | Purpose |
|-------|---------|
| `--primary` | Main brand purple |
| `--secondary` | Secondary purple |
| `--accent` | Pink accent |
| `--glow-primary/secondary/accent/cyan/gold` | Glow/highlight colors |
| `--glass` / `--glass-border` | Glass morphism backgrounds |
| `--card` / `--card-foreground` | Card surfaces |

### Custom CSS Classes (in `index.css`)

| Class | Purpose |
|-------|---------|
| `.glass` / `.glass-heavy` | Glass morphism with backdrop blur |
| `.gradient-text` | Multi-color gradient text |
| `.gradient-text-gold` | Gold gradient text |
| `.glow-primary` / `.glow-accent` | Colored box shadows |
| `.holo-border` | Animated holographic conic-gradient border |
| `.btn-magnetic` | Gradient button with hover state |
| `.shimmer` | Loading skeleton shimmer |
| `.noise` | Subtle noise texture overlay |
| `.pulse-ring` | Pulsing ring animation |
| `.scrollbar-hide` | Hide scrollbars cross-browser |

### Fonts

- **Display**: Syne (headings, brand text)
- **Body**: Space Grotesk (body text, UI)

Both loaded via Google Fonts CDN in `index.css`.

### Rules for AI Agents

1. **NEVER use raw color values** (e.g., `text-white`, `bg-black`) in components — always use semantic tokens (`text-foreground`, `bg-background`, `text-primary`, etc.)
2. All custom colors must be added to both `index.css` (as CSS vars) and `tailwind.config.ts`
3. Ensure both dark and light modes look correct
4. Use `hsl()` format for all colors

---

## 9. Custom Hooks

| Hook | File | Purpose |
|------|------|---------|
| `useTheme` | `src/hooks/useTheme.tsx` | Provides `theme` ('dark'/'light') and `toggleTheme()` via Context. Persists to localStorage. |
| `useFavorites` | `src/hooks/useFavorites.ts` | Manages a Set of favorited event IDs. Persists to localStorage. Returns `toggleFavorite`, `isFavorite`, `count`. |
| `useMobile` | `src/hooks/use-mobile.tsx` | Returns boolean for mobile breakpoint detection. |
| `useToast` | `src/hooks/use-toast.ts` | shadcn toast notification system. |

---

## 10. Environment Variables

**None required.** The application has no external dependencies, APIs, or secrets. It runs entirely in the browser.

---

## 11. Known Issues & Limitations

1. **No authentication** — The admin dashboard (`/admin`) is publicly accessible. Anyone with the URL can modify events, ads, and articles.
2. **localStorage limits** — Base64-encoded images stored in localStorage can hit browser storage limits (~5–10 MB). Large galleries or many high-res uploads will fail silently.
3. **No real analytics** — Admin traffic charts and ad analytics display simulated/random data.
4. **Mock data coupling** — If `localStorage` is cleared, the app falls back to hardcoded mock data. There is no data migration strategy.
5. **3D performance** — The React Three Fiber globe (`GlobeScene`, `MapView`) can be heavy on low-end devices. Components are lazy-loaded to mitigate initial load impact.
6. **Theme transition jank** — A global CSS transition on `background-color`/`color` is applied to all elements (`body *`), with exclusions for canvas/animations. This can occasionally cause jank.
7. **No SSR/SEO** — As a client-side SPA, there is no server-side rendering. Search engines may not index dynamic content.
8. **Simulated loading** — The initial 1.8s loading skeleton in `Index.tsx` is a fake delay (`setTimeout`), not tied to actual data loading.

---

## 12. Development Decisions

1. **Frontend-only architecture** — Chosen deliberately for static hosting simplicity. All persistence uses localStorage to avoid backend dependency.
2. **Lazy loading** — All heavy homepage components are loaded via `React.lazy()` + `Suspense` to improve initial paint time.
3. **Three card visual styles** — Events have a `cardType` property (`holographic`, `liquid`, `portal`) that determines their visual treatment, adding variety to the grid.
4. **HSL design tokens** — All colors use HSL format for easy manipulation and theme-ability. The glass morphism and glow effects rely on these tokens.
5. **shadcn/ui** — Used as the component primitive layer. Components in `src/components/ui/` are generated by shadcn CLI — they should be customized via variants, not by editing the files directly.
6. **Framer Motion everywhere** — Entrance animations, page transitions, hover effects, and the mobile menu all use Framer Motion for consistency.
7. **@dnd-kit for reordering** — The admin event table supports drag-and-drop reordering via @dnd-kit.
8. **Ad rotation system** — Sponsored ads support per-slot assignment, configurable display duration, and transition effects (fade/slide/flip) with speed control.
9. **Blog via query params** — Blog article detail uses `?article=<slug>` rather than a separate route, keeping the router simple.

---

## 13. Do Not Modify

| File/Directory | Reason |
|----------------|--------|
| `src/components/ui/*` | Auto-generated by shadcn CLI. Customize via variants or wrapper components instead. |
| `package.json` | Read-only. Use `lov-add-dependency` / `lov-remove-dependency` tools. |
| `package-lock.json` / `bun.lockb` | Auto-generated lock files. |
| `.gitignore` | Project-level git config. |
| `public/earth-texture.jpg` | Required by the 3D globe. Removing it breaks MapView. |
| `src/data/events.ts` (interface) | The `DentalEvent` interface is referenced across many components. Changes require updating all consumers. |
| `src/data/sponsoredAds.ts` (interface) | The `SponsoredAd` interface is used by the ad system. Changes ripple through admin + display components. |

---

## 14. Next Steps / Planned Improvements

1. **Authentication** — Add login/auth gate for the admin dashboard (consider Lovable Cloud / Supabase).
2. **Backend migration** — Move from localStorage to a real database for events, ads, and articles.
3. **Real analytics** — Replace simulated charts with actual page view / click tracking.
4. **Custom logo** — Replace the Sparkles icon in the navbar with a proper EventaDent logo.
5. **Event registration** — Add registration flow with form submission.
6. **Image optimization** — Replace base64 storage with proper file storage (Supabase Storage or CDN).
7. **SEO improvements** — Add meta tags, Open Graph images, and consider SSR or pre-rendering.
8. **Internationalization (i18n)** — Support multiple languages for the global audience.
9. **PWA support** — Add service worker and manifest for offline access.
10. **Accessibility audit** — Ensure WCAG 2.1 AA compliance across all components.

---

## Appendix: localStorage Keys

| Key | Type | Used By |
|-----|------|---------|
| `admin-events` | `DentalEvent[]` | `AdminDashboard`, `Index` (fallback to `MOCK_EVENTS`) |
| `admin-ads` | `SponsoredAd[]` | `AdminDashboard`, `Index` (fallback to `DEFAULT_ADS`) |
| `admin-articles` | `BlogArticle[]` | `AdminDashboard`, `Blog` (fallback to `MOCK_ARTICLES`) |
| `dental-events-favorites` | `string[]` (event IDs) | `useFavorites` hook |
| `theme` | `'dark' \| 'light'` | `useTheme` hook |
