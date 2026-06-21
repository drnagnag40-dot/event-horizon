import coverOrthodonticCongress from '@/assets/blog/cover-orthodontic-congress.jpg';
import coverTop5Conferences from '@/assets/blog/cover-top5-conferences.jpg';
import coverDigitalWorkflows from '@/assets/blog/cover-digital-workflows.jpg';
import coverFirstTimersGuide from '@/assets/blog/cover-first-timers-guide.jpg';

export interface BlogArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  author: string;
  authorAvatar: string;
  publishedAt: string;
  updatedAt?: string;
  category: 'Event Coverage' | 'Recommendations' | 'Industry News' | 'Tips & Guides';
  tags: string[];
  relatedEventIds: string[];
  isPublished: boolean;
  readTimeMinutes: number;
}

export const ARTICLE_CATEGORIES = ['Event Coverage', 'Recommendations', 'Industry News', 'Tips & Guides'] as const;

export const MOCK_ARTICLES: BlogArticle[] = [
  {
    id: 'a1',
    title: 'World Orthodontic Congress 2026: What to Expect in Tokyo',
    slug: 'world-orthodontic-congress-2026-preview',
    excerpt: 'A comprehensive preview of the biggest orthodontics gathering of the year, featuring AI-driven treatment planning and clear aligner innovations.',
    content: `## The Biggest Orthodontic Event of 2026

The **World Orthodontic Congress** returns this April in Tokyo, and it promises to be a landmark edition. With over 3,200 attendees already registered, the event at Tokyo International Forum is shaping up to be the must-attend conference for orthodontic professionals worldwide.

### Key Highlights

**AI-Driven Treatment Planning**
Dr. Sarah Chen from MIT's Digital Dentistry Lab will present groundbreaking research on machine learning algorithms that can predict treatment outcomes with 94% accuracy. This session alone is worth the trip.

**Clear Aligner Workshop**
A hands-on, full-day workshop covering the latest generation of clear aligners, including new thermoplastic materials that offer better force distribution and patient comfort.

**Digital Workflow Integration**
From 3D scanning to final appliance delivery, learn how leading practices are achieving fully digital workflows that reduce chair time by 40%.

### Our Recommendations

If you're attending, here are our top picks:
1. **Don't miss** the opening keynote by Dr. Kenji Yamamoto on the future of biomechanics
2. **Book early** for the hands-on workshops — they fill up fast
3. **Network** at the Welcome Gala on April 15th — it's where the real connections happen

### Travel Tips

Tokyo in April means cherry blossom season. Consider arriving a day early to enjoy the sakura at nearby Ueno Park. The conference venue is easily accessible from all major hotels via the Yurakucho Line.

*Registration deadline: March 1, 2026. Early bird pricing ends February 15.*`,
    coverImage: coverOrthodonticCongress,
    author: 'Dr. Elena Vasquez',
    authorAvatar: '',
    publishedAt: '2026-01-15',
    category: 'Event Coverage',
    tags: ['Orthodontics', 'AI', 'Clear Aligners', 'Tokyo'],
    relatedEventIds: ['1'],
    isPublished: true,
    readTimeMinutes: 5,
  },
  {
    id: 'a2',
    title: 'Top 5 Dental Conferences You Can\'t Miss in 2026',
    slug: 'top-5-dental-conferences-2026',
    excerpt: 'Our curated list of the most impactful dental events coming up this year, from implantology to cosmetic dentistry.',
    content: `## Our Annual Picks for Must-Attend Events

Every year, we review hundreds of dental conferences worldwide to bring you the ones that truly deliver value. Here are our top 5 picks for 2026.

### 1. European Implantology Summit — Berlin
**May 20–23** | The gold standard for implant education. Live surgery broadcasts from Charité Hospital make this uniquely immersive.

### 2. AI in Dentistry Conference — San Francisco
**June 5–7** | If you're not integrating AI into your practice yet, this is where to start. Stanford's Dr. Alex Rivera leads an exceptional program.

### 3. Zygomatic Implant Workshop — Porto
**May 15–17** | For the surgically ambitious. Prof. Paulo Maló's workshops are legendary and limited to 150 participants.

### 4. Oral Surgery Symposium — Paris
**March 25–27** | Two world-class speakers, stunning venue, and the latest in minimally invasive techniques.

### 5. Smile Design Masterclass — Dubai
**March 10–12** | Dr. Maria Fontana's approach to digital smile design has transformed practices worldwide. Worth every penny.

### Honorable Mentions
- Dental Laser Technology Expo (Dubai, September)
- CBCT & 3D Imaging Masterclass (Singapore, July)

*Tip: Many of these events offer combo discounts if you register for multiple conferences from the same organizer.*`,
    coverImage: coverTop5Conferences,
    author: 'Editorial Team',
    authorAvatar: '',
    publishedAt: '2026-01-20',
    category: 'Recommendations',
    tags: ['Guide', 'Conferences', 'Implants', 'Cosmetic'],
    relatedEventIds: ['2', '4', '17', '8', '3'],
    isPublished: true,
    readTimeMinutes: 4,
  },
  {
    id: 'a3',
    title: 'How Digital Workflows Are Reshaping Orthodontics in 2026',
    slug: 'digital-workflows-reshaping-orthodontics',
    excerpt: 'From 3D scanning to AI treatment planning, the digital revolution in orthodontics is accelerating faster than ever.',
    content: `## The Digital Orthodontics Revolution

The shift to digital workflows in orthodontics isn't just a trend — it's a fundamental transformation of how we practice. Here's what's driving the change in 2026.

### The Scanner Wars

Intraoral scanners have reached a maturity point where accuracy differences between top brands are negligible. The real differentiator now is software integration and AI-powered analysis.

### AI Treatment Planning

Machine learning models trained on millions of cases can now suggest optimal treatment plans in seconds. While the orthodontist's clinical judgment remains essential, AI serves as a powerful decision-support tool.

### 3D Printing in the Operatory

Desktop 3D printers capable of producing clear aligners in-house are becoming affordable for mid-size practices. This eliminates shipping delays and gives practitioners more control over the fabrication process.

### Where to Learn More

The **Digital Orthodontics Workshop** in Seoul (February 18–20) offers the most comprehensive hands-on training in this space. Led by Dr. Min-Ji Park, it covers everything from scanning protocols to aligner fabrication.

*The future is digital, and the future is now.*`,
    coverImage: coverDigitalWorkflows,
    author: 'Dr. Marcus Chen',
    authorAvatar: '',
    publishedAt: '2026-02-01',
    category: 'Industry News',
    tags: ['Digital', 'Orthodontics', '3D Printing', 'AI'],
    relatedEventIds: ['7', '1'],
    isPublished: true,
    readTimeMinutes: 4,
  },
  {
    id: 'a4',
    title: 'A First-Timer\'s Guide to Dental Conferences',
    slug: 'first-timers-guide-dental-conferences',
    excerpt: 'Everything you need to know before attending your first major dental conference — from packing tips to networking strategies.',
    content: `## Your Complete Guide to Conference Success

Attending your first dental conference can be overwhelming. With thousands of attendees, dozens of sessions, and endless exhibition halls, where do you even begin? Here's our practical guide.

### Before You Go

1. **Register early** — popular workshops sell out months in advance
2. **Plan your schedule** — most conferences publish their programs online weeks ahead
3. **Set goals** — are you there to learn, network, or explore new products?
4. **Business cards** — yes, they still matter

### During the Conference

**Morning sessions** tend to be the most valuable. Arrive early, grab a good seat, and engage with speakers during Q&A.

**Exhibition halls** are best visited during off-peak hours (early morning or late afternoon) when vendors have more time for one-on-one conversations.

**Networking events** are where the real magic happens. Don't skip the evening socials.

### After the Conference

- Follow up with contacts within 48 hours
- Share key takeaways with your team
- Implement at least one new technique within 30 days

*Remember: The best conference experience is one where you leave inspired AND with actionable next steps.*`,
    coverImage: coverFirstTimersGuide,
    author: 'Sarah Mitchell',
    authorAvatar: '',
    publishedAt: '2026-02-05',
    category: 'Tips & Guides',
    tags: ['Guide', 'Networking', 'Tips', 'First-Timer'],
    relatedEventIds: [],
    isPublished: true,
    readTimeMinutes: 3,
  },
  {
    id: 'a5',
    title: 'The Best Dental Conferences to Attend in 2025: A Complete Guide',
    slug: 'best-dental-conferences-2025-guide',
    excerpt: 'A comprehensive guide to the top dental conferences of 2025, organized by specialty and region, with CE credits, registration deadlines, and what to expect at each event.',
    content: `## Your Definitive Guide to Dental Conferences 2025

With hundreds of dental conferences happening worldwide in 2025, choosing the right ones can be overwhelming. We've categorized the most impactful **dental conferences 2025** by specialty and region — complete with CE credits, registration deadlines, and our editorial take on each.

### By Specialty

#### Orthodontics
- **AAO Annual Session 2025** — Philadelphia, USA · May 2–5 · Up to 28 CE credits · Registration deadline: April 1, 2025
- **World Federation of Orthodontists Congress** — Rome, Italy · September 18–21 · 30 CE credits · Early bird: June 30
- **European Aligner Society Congress** — Vienna · March 14–15 · 14 CE credits

#### Implantology
- **EAO Annual Scientific Meeting** — Barcelona, Spain · October 9–11 · 24 CE credits · Registration deadline: August 31
- **Academy of Osseointegration Annual Meeting** — Las Vegas, USA · February 27 – March 1 · Up to 22 CE credits
- **Zygomatic Implant Workshop** — Porto · May · Limited to 150 attendees — register the moment doors open

#### General Dentistry & CE
- **ADA SmileCon 2025** — Washington, D.C. · October 9–11 · 25+ CE credits · The single largest gathering of US general dentists
- **FDI World Dental Congress** — Shanghai · September 9–12 · 20 CE credits · The global benchmark for general practice

#### Cosmetic & Restorative
- **AACD Annual Scientific Session** — Seattle, USA · April 30 – May 3 · 22 CE credits
- **Smile Design Masterclass** — Dubai · March · Hands-on, 14 CE credits

#### Pediatric, Endo, Perio
- **AAPD Annual Session** — Denver · May 22–25 · Pediatric-focused, 24 CE credits
- **AAE Annual Meeting** — Boston · April 23–26 · Endodontics, 20 CE credits
- **AAP Annual Meeting** — Honolulu · October 25–28 · Periodontology, 22 CE credits

### By Region

#### North America
SmileCon, AAO, AAE, AAPD, AAP, Greater New York Dental Meeting (Nov 28 – Dec 3, free entry, 250+ CE sessions), Chicago Midwinter Meeting (Feb 20–22).

#### Europe
EAO Barcelona, WFO Rome, EAS Vienna, BDA Conference Manchester (May 15–17), IDS Cologne (March 25–29 — the world's largest dental trade fair).

#### Asia-Pacific
FDI Shanghai, Australian Dental Congress (Sydney, April), IDEM Singapore (April 11–13), Japan Dental Show (Yokohama, October).

#### Middle East & Africa
AEEDC Dubai (February 4–6 — the largest scientific dental conference globally, 40+ CE credits), Saudi Dental Society Conference (Riyadh, March).

### How to Choose

1. **Match the topic to your gap.** Pick conferences that address a clinical area you actively want to improve, not just the biggest name.
2. **Check CE accreditation.** Verify the conference is recognized by your local dental board before paying.
3. **Plan registration early.** The best workshops (zygomatic implants, live surgery, hands-on aligner labs) sell out 6+ months ahead.
4. **Budget for travel + accommodation.** Conference fees are usually the smallest line item.
5. **Combine with trade fairs.** IDS Cologne and AEEDC Dubai pair scientific sessions with massive exhibitor halls — great for sourcing new tech.

### Don't Miss the Deadlines

Most flagship 2025 dental conferences close early-bird registration 2–3 months before the event. Save 20–40% by booking before:
- AAO Philadelphia — February 15
- EAO Barcelona — July 15
- ADA SmileCon — July 31
- FDI Shanghai — June 30

*Browse the full EventaDent calendar to filter dental conferences 2025 by date, specialty, location, and CE credits — and set alerts for registration deadlines.*`,
    coverImage: coverTop5Conferences,
    author: 'Editorial Team',
    authorAvatar: '',
    publishedAt: '2025-01-10',
    category: 'Recommendations',
    tags: ['Guide', 'Conferences', '2025', 'CE Credits'],
    relatedEventIds: ['2', '4', '17', '8', '3', '1', '7'],
    isPublished: true,
    readTimeMinutes: 7,
  },
];
