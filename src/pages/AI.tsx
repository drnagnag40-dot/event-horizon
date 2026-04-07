import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Sparkles, Tags, FileText, MessageCircle, Search, MapPin, Briefcase, Calendar, ChevronRight, Zap, Globe, Brain, Wand2 } from "lucide-react";
import { SmartRecommendations, AutoTagger, ContentGenerator } from "@/components/EventaDentAI";
import SEO from "@/components/SEO";
import Navbar from "@/components/Navbar";

const TABS = [
  { id: "recommendations", label: "Smart Recommendations", icon: Sparkles, description: "AI-powered event & job matching" },
  { id: "tagger", label: "Auto-Tagger", icon: Tags, description: "Instant listing categorization" },
  { id: "content", label: "Content Generator", icon: FileText, description: "Professional listing copy" },
  { id: "chat", label: "AI Chatbot", icon: MessageCircle, description: "Ask anything about dental events" },
] as const;

const DEMO_LISTINGS = [
  { id: "1", title: "Arab Orthodontic Congress 2025", type: "event", subtype: "International Congress", location: "Cairo, Egypt", specialty: "Orthodontics", date: "September 12-14, 2025", ce_credits: true },
  { id: "2", title: "Gulf Implant Masterclass — Dubai", type: "event", subtype: "Masterclass", location: "Dubai, UAE", specialty: "Implantology", date: "October 5, 2025", ce_credits: true },
  { id: "3", title: "Associate Dentist — London NHS Practice", type: "job", subtype: "Associate Dentist", location: "London, UK", specialty: "General Dentistry", deadline: "Rolling" },
  { id: "4", title: "Specialist Orthodontist — Saudi Arabia", type: "job", subtype: "Specialist", location: "Riyadh, Saudi Arabia", specialty: "Orthodontics", deadline: "30 June 2025" },
  { id: "5", title: "Aesthetic Dentistry Online Bootcamp", type: "event", subtype: "Webinar Series", location: "Online / Global", specialty: "Aesthetic Dentistry", date: "Monthly", ce_credits: true },
  { id: "6", title: "Senior Implantologist — Dubai JBR Clinic", type: "job", subtype: "Specialist", location: "Dubai, UAE", specialty: "Implantology", deadline: "Open" },
  { id: "7", title: "European Endodontics Congress 2025", type: "event", subtype: "National Conference", location: "Istanbul, Turkey", specialty: "Endodontics", date: "November 2025", ce_credits: true },
  { id: "8", title: "Pediatric Dentist — Cairo Private Clinic", type: "job", subtype: "Specialist", location: "Cairo, Egypt", specialty: "Pediatric Dentistry", deadline: "Open" },
];

const FEATURES = [
  { icon: Brain, title: "Smart Matching", desc: "AI analyzes your profile to find the most relevant events and jobs worldwide", tabId: "recommendations" },
  { icon: Wand2, title: "Auto-Categorize", desc: "Paste any listing and get instant categorization with specialties, tags, and SEO", tabId: "tagger" },
  { icon: FileText, title: "Content Writing", desc: "Generate professional listing copy from raw notes — headline to meta description", tabId: "content" },
  { icon: MessageCircle, title: "AI Assistant", desc: "Chat with our AI to discover conferences, courses, and career opportunities", tabId: "chat" },
];

export default function AI() {
  const [activeTab, setActiveTab] = useState<string>("recommendations");
  const tabsSectionRef = useRef<HTMLDivElement>(null);

  const handleFeatureClick = (tabId: string) => {
    setActiveTab(tabId);
    tabsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <SEO
        title="AI Tools — EventaDent"
        description="AI-powered tools for dental professionals. Smart recommendations, auto-tagging, content generation, and an intelligent chatbot."
      />
      <Navbar onSearchClick={() => {}} onMapClick={() => {}} />

      {/* Hero Section */}
      <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden pt-24 pb-16">
        {/* Animated background */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-primary/5" />
          <motion.div
            className="absolute top-20 left-1/4 w-96 h-96 rounded-full bg-glow-primary/10 blur-[120px]"
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute bottom-20 right-1/4 w-80 h-80 rounded-full bg-glow-accent/10 blur-[100px]"
            animate={{ scale: [1.2, 1, 1.2], opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-glow-cyan/5 blur-[150px]"
            animate={{ rotate: 360 }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          />
        </div>

        <div className="container max-w-5xl mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <motion.div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <Zap className="w-4 h-4 text-glow-accent" />
              <span className="text-sm font-medium text-foreground/80">Powered by AI</span>
            </motion.div>

            <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold mb-6 tracking-tight">
              <span className="text-foreground">EventaDent </span>
              <span className="gradient-text bg-gradient-to-r from-glow-primary via-glow-cyan to-glow-accent bg-clip-text text-transparent">
                AI Suite
              </span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              Intelligent tools that help dental professionals discover events, match with opportunities, 
              and create compelling content — all powered by AI.
            </p>
          </motion.div>

          {/* Feature cards */}
          <motion.div
            className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                className="glass rounded-xl p-4 text-center group cursor-pointer hover:bg-primary/5 transition-all duration-300"
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                onClick={() => handleFeatureClick(f.tabId)}
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-3 group-hover:bg-primary/20 transition-colors">
                  <f.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-display text-sm font-semibold text-foreground mb-1">{f.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Tabs Section */}
      <section ref={tabsSectionRef} className="container max-w-5xl mx-auto px-4 pb-24 scroll-mt-20">
        {/* Tab Navigation */}
        <motion.div
          className="flex flex-wrap justify-center gap-2 mb-8"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                    : "glass text-muted-foreground hover:text-foreground hover:bg-accent/50"
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
                {isActive && (
                  <motion.div
                    className="absolute inset-0 rounded-xl bg-primary -z-10"
                    layoutId="activeTab"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                  />
                )}
              </button>
            );
          })}
        </motion.div>

        {/* Active Tab Description */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="text-center mb-8"
          >
            <p className="text-muted-foreground text-sm">
              {TABS.find(t => t.id === activeTab)?.description}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            className="glass rounded-2xl overflow-hidden shadow-xl shadow-primary/5"
          >
            {activeTab === "recommendations" && <SmartRecommendations listings={DEMO_LISTINGS} />}
            {activeTab === "tagger" && <AutoTagger />}
            {activeTab === "content" && <ContentGenerator />}
            {activeTab === "chat" && (
              <div className="py-20 px-6 text-center">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", bounce: 0.4 }}
                >
                  <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6 animate-float">
                    <Bot className="w-10 h-10 text-primary" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-foreground mb-3">
                    EventaDent AI Assistant
                  </h3>
                  <p className="text-muted-foreground max-w-md mx-auto mb-6">
                    The chat widget is always available as a floating button in the bottom-right corner. 
                    Click the 🦷 button to start a conversation.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3">
                    {["Find events", "Discover jobs", "CE courses", "Ask anything"].map((label, i) => (
                      <motion.span
                        key={label}
                        className="px-4 py-2 rounded-full glass text-sm text-foreground/70"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 + i * 0.1 }}
                      >
                        {label}
                      </motion.span>
                    ))}
                  </div>
                </motion.div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </section>
    </>
  );
}
