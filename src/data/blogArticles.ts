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
];
