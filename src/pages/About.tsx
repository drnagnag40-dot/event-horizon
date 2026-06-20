import { motion } from 'framer-motion';
import { Users, Globe, Calendar, Award, Target, Heart, Sparkles, Mail, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import CinematicFooter from '@/components/CinematicFooter';
import SEO from '@/components/SEO';
import { breadcrumbJsonLd } from '@/components/SEO';
import Breadcrumbs from '@/components/Breadcrumbs';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] } }),
};

const STATS = [
  { value: '25+', label: 'Dental Events', icon: Calendar },
  { value: '100+', label: 'Job Listings', icon: Award },
  { value: '30+', label: 'Countries Covered', icon: Globe },
  { value: '10K+', label: 'Monthly Visitors', icon: Users },
];

const VALUES = [
  { icon: Target, title: 'Precision', description: 'We curate only the most relevant dental events, jobs, and speakers — no noise, no spam.' },
  { icon: Globe, title: 'Global Reach', description: 'From Tokyo to Toronto, we connect dental professionals with opportunities across 30+ countries.' },
  { icon: Heart, title: 'Community First', description: 'Built by dental professionals, for dental professionals. Every feature serves the community.' },
  { icon: Sparkles, title: 'Innovation', description: 'Interactive 3D globes, AI-powered search, and immersive event previews — we push boundaries.' },
];

const TEAM = [
  { name: 'Dr. Sarah Mitchell', role: 'Founder & CEO', bio: 'Orthodontist turned entrepreneur with 15 years of clinical experience and a passion for connecting dental professionals worldwide.' },
  { name: 'Dr. James Park', role: 'Head of Content', bio: 'Former dental school professor who curates our event catalog and ensures every listing meets our quality standards.' },
  { name: 'Lina Hafeez', role: 'Product Lead', bio: 'UX specialist focused on making conference discovery intuitive and delightful for busy dental professionals.' },
  { name: 'Marco Rossi', role: 'Partnerships Director', bio: 'Bridges the gap between event organizers, dental companies, and our growing community of subscribers.' },
];

const FEATURES = [
  'Interactive 3D globe with real-time event markers',
  'Smart search with autocomplete and recent history',
  'Personalized newsletter with event & job preferences',
  'Multi-language support (EN, FR, ES, AR)',
  'Featured speakers directory with LinkedIn profiles',
  'Admin dashboard for event & content management',
  'Blog with dental industry insights and conference guides',
  'PWA support — install on any device',
];

export default function About() {
  return (
    <>
      <SEO
        title="About EventaDent — Our Mission to Connect Dental Professionals"
        description="EventaDent is the world's leading platform for discovering dental conferences, workshops, and career opportunities. Learn about our mission, team, and the technology powering dental event discovery."
        canonical="https://eventadent.lovable.app/about"
        keywords="about eventadent, dental conference platform, dental event discovery, dental community, dental careers platform"
        jsonLd={[
          breadcrumbJsonLd([
            { name: 'Home', url: 'https://eventadent.lovable.app' },
            { name: 'About', url: 'https://eventadent.lovable.app/about' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'AboutPage',
            name: 'About EventaDent',
            description: 'Learn about EventaDent\'s mission to connect dental professionals with the best conferences, workshops, and career opportunities worldwide.',
            url: 'https://eventadent.lovable.app/about',
            mainEntity: {
              '@type': 'Organization',
              name: 'EventaDent',
              url: 'https://eventadent.lovable.app',
              description: 'The world\'s leading platform for dental event discovery and dental career opportunities.',
              foundingDate: '2024',
              sameAs: ['https://linkedin.com/company/eventadent', 'https://twitter.com/eventadent'],
            },
          },
        ]}
      />

      <div className="min-h-screen bg-background">
        <Navbar onSearchClick={() => {}} onMapClick={() => {}} />

        {/* Hero */}
        <section className="relative pt-28 pb-20 px-4 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
          <div className="max-w-4xl mx-auto text-center relative z-10">
            <Breadcrumbs items={[{ label: 'About' }]} className="justify-center mb-8" />

            <motion.h1
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              Connecting Dental Professionals{' '}
              <span className="bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
                Worldwide
              </span>
            </motion.h1>

            <motion.p
              className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.7 }}
            >
              EventaDent is the all-in-one platform for discovering dental conferences, workshops, speakers, and career opportunities — designed to help you grow professionally, no matter where you practice.
            </motion.p>
          </div>
        </section>

        {/* Stats */}
        <section className="py-12 px-4">
          <div className="max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-4">
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                className="text-center p-6 rounded-2xl bg-card border border-border/50"
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
              >
                <stat.icon className="w-6 h-6 mx-auto mb-3 text-primary" />
                <p className="font-display text-3xl font-bold text-foreground">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Mission */}
        <section className="py-20 px-4">
          <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              <h2 className="font-display text-3xl font-bold text-foreground mb-4">Our Mission</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                The dental industry hosts thousands of conferences, workshops, and summits every year — yet finding the right ones remains fragmented and time-consuming. EventaDent was born from a simple idea: <strong className="text-foreground">dental professionals deserve a single, beautiful platform</strong> to discover every event that matters to their career.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-6">
                We don't just list events. We provide rich previews, speaker profiles, registration deadlines, interactive maps, and a curated job board — all in one place. Whether you're an orthodontist in Dubai looking for your next conference or a dental student exploring career paths, EventaDent has you covered.
              </p>
              <Link
                to="/"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 transition-opacity"
              >
                Explore Events <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>

            <motion.div
              className="grid grid-cols-2 gap-3"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              {VALUES.map((v, i) => (
                <div key={v.title} className="p-4 rounded-xl bg-card border border-border/50">
                  <v.icon className="w-5 h-5 text-accent mb-2" />
                  <h3 className="font-display font-bold text-foreground text-sm mb-1">{v.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{v.description}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Features */}
        <section className="py-20 px-4 bg-card/50">
          <div className="max-w-4xl mx-auto text-center">
            <motion.h2
              className="font-display text-3xl font-bold text-foreground mb-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              What Makes EventaDent Different
            </motion.h2>
            <motion.p
              className="text-muted-foreground mb-10 max-w-xl mx-auto"
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              Built with cutting-edge technology and a deep understanding of what dental professionals need.
            </motion.p>

            <div className="grid sm:grid-cols-2 gap-3 text-left max-w-2xl mx-auto">
              {FEATURES.map((f, i) => (
                <motion.div
                  key={i}
                  className="flex items-start gap-3 p-3 rounded-lg"
                  custom={i}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUp}
                >
                  <CheckCircle2 className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                  <span className="text-sm text-foreground">{f}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="py-20 px-4">
          <div className="max-w-5xl mx-auto">
            <motion.div
              className="text-center mb-12"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="font-display text-3xl font-bold text-foreground mb-3">Meet the Team</h2>
              <p className="text-muted-foreground max-w-lg mx-auto">
                A passionate group of dental professionals and technologists on a mission to modernize event discovery.
              </p>
            </motion.div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {TEAM.map((member, i) => (
                <motion.div
                  key={member.name}
                  className="p-5 rounded-2xl bg-card border border-border/50 text-center"
                  custom={i}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUp}
                >
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 border-2 border-primary/30 mx-auto mb-4 flex items-center justify-center">
                    <span className="font-display font-bold text-lg text-primary">
                      {member.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-foreground">{member.name}</h3>
                  <p className="text-xs text-primary font-medium mb-2">{member.role}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{member.bio}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 px-4">
          <motion.div
            className="max-w-3xl mx-auto text-center p-10 rounded-3xl bg-gradient-to-br from-primary/10 via-card to-accent/10 border border-border/50"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <Mail className="w-8 h-8 mx-auto mb-4 text-primary" />
            <h2 className="font-display text-2xl font-bold text-foreground mb-3">Stay in the Loop</h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Subscribe to our newsletter for curated event picks, industry news, and exclusive job listings delivered to your inbox.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 transition-opacity"
              >
                Explore Events <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/jobs"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-border text-foreground font-medium text-sm hover:bg-muted/50 transition-colors"
              >
                Browse Jobs
              </Link>
            </div>
          </motion.div>
        </section>

        <CinematicFooter />
      </div>
    </>
  );
}
