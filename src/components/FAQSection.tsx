import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

export const DENTAL_FAQS = [
  {
    question: 'What are the top dental conferences in 2026?',
    answer: 'The top dental conferences in 2026 include IDS Cologne, the ADA Annual Meeting, AEEDC Dubai, FDI World Dental Congress, and the Greater New York Dental Meeting. EventaDent lists all major dental events worldwide with dates, locations, and registration details.',
  },
  {
    question: 'How do I find dental continuing education (CE) events near me?',
    answer: 'Use EventaDent\'s interactive map and search filters to discover dental CE events by location, category, and date. You can filter by workshops, conferences, summits, and more across 50+ countries.',
  },
  {
    question: 'What types of dental events does EventaDent cover?',
    answer: 'EventaDent covers dental conferences, implantology workshops, orthodontics summits, digital dentistry seminars, pediatric dentistry courses, oral surgery training, endodontics masterclasses, periodontics symposiums, and dental technology expos.',
  },
  {
    question: 'How can I register for a dental conference?',
    answer: 'Each event listing on EventaDent includes a direct registration link to the official event website. You can also set reminders for registration deadlines and save events to your favorites list.',
  },
  {
    question: 'Are there dental job opportunities listed on EventaDent?',
    answer: 'Yes, EventaDent features 100+ dental job listings across clinical, academic, management, and industry roles worldwide. You can filter by job type, category, and location, and view opportunities on an interactive 3D globe.',
  },
  {
    question: 'Who are the featured speakers at dental events?',
    answer: 'EventaDent showcases leading dental professionals and keynote speakers from major conferences. Browse speaker profiles with their specialties, upcoming appearances, and professional backgrounds on our dedicated Speakers page.',
  },
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="max-w-4xl mx-auto px-4 py-16 sm:py-20" aria-labelledby="faq-heading">
      <h2 id="faq-heading" className="text-2xl sm:text-3xl font-bold text-center text-foreground mb-3">
        Frequently Asked Questions
      </h2>
      <p className="text-center text-muted-foreground mb-10 max-w-2xl mx-auto">
        Everything dental professionals need to know about finding and attending events worldwide.
      </p>
      <div className="space-y-3" itemScope itemType="https://schema.org/FAQPage">
        {DENTAL_FAQS.map((faq, i) => (
          <div
            key={i}
            className="rounded-xl border border-border bg-card overflow-hidden"
            itemScope
            itemProp="mainEntity"
            itemType="https://schema.org/Question"
          >
            <button
              onClick={() => setOpenIndex(openIndex === i ? null : i)}
              className="w-full flex items-center justify-between px-5 py-4 text-left text-foreground font-medium hover:bg-muted/50 transition-colors"
              aria-expanded={openIndex === i}
              aria-controls={`faq-answer-${i}`}
              itemProp="name"
            >
              <span>{faq.question}</span>
              <ChevronDown
                className={`w-5 h-5 shrink-0 ml-2 text-muted-foreground transition-transform duration-200 ${openIndex === i ? 'rotate-180' : ''}`}
              />
            </button>
            <AnimatePresence initial={false}>
              {openIndex === i && (
                <motion.div
                  id={`faq-answer-${i}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                  itemScope
                  itemProp="acceptedAnswer"
                  itemType="https://schema.org/Answer"
                >
                  <p className="px-5 pb-4 text-muted-foreground leading-relaxed" itemProp="text">
                    {faq.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </section>
  );
}
