/**
 * EventaDentAI.jsx — AI Components for EventaDent (eventadent.com)
 * "Dental Events Reimagined" — Global search engine for dental events & jobs
 * Powered by One (withone.ai) Agent Infrastructure
 *
 * SETUP IN LOVABLE:
 * 1. Settings → Environment Variables → Add:
 *    VITE_ONE_API_KEY   = your key from app.withone.ai/api-keys
 *    VITE_ONE_AGENT_ID  = your agent ID from app.withone.ai/agents
 *
 * 2. In your One dashboard (app.withone.ai/agents), set your agent's system prompt to:
 *    "You are the EventaDent AI Assistant — the smart layer behind eventadent.com,
 *     the global search engine for dental events and job opportunities.
 *     You help dental professionals worldwide — dentists, specialists, hygienists,
 *     dental nurses, practice managers, and dental students — discover conferences,
 *     congresses, workshops, CE courses, and career opportunities.
 *     You understand dental specialties: General Dentistry, Orthodontics, Implantology,
 *     Oral Surgery, Endodontics, Periodontics, Pediatric Dentistry, Prosthodontics,
 *     Aesthetic Dentistry, and Dental Technology.
 *     Always be concise, professional, and encouraging. When recommending events or jobs,
 *     mention location, date/deadline, and why it's relevant. Refer to the platform as
 *     EventaDent."
 *
 * 3. Import components:
 *    import { ChatWidget, SmartRecommendations, AutoTagger, ContentGenerator } from './EventaDentAI'
 *    import EventaDentAIDemoPage from './EventaDentAI'  // full demo
 */

import { useState, useRef, useEffect } from "react";

// ─── Brand tokens ─────────────────────────────────────────────────────────────
const BRAND = {
  primary: "#1a6b4a",       // deep dental green
  primaryDark: "#134f38",
  primaryLight: "#e8f5ef",
  accent: "#f0a500",        // warm gold for highlights
  accentLight: "#fff8e6",
  text: "#1a1a2e",
  textMuted: "#6b7280",
  border: "#e0ece6",
  bg: "#f7fbf9",
  white: "#ffffff",
};

const ONE_API_KEY = import.meta.env.VITE_ONE_API_KEY || "";
const ONE_AGENT_ID = import.meta.env.VITE_ONE_AGENT_ID || "";

// ─── EventaDent-specific agent context injected into every prompt ─────────────
const EVENTADENT_CONTEXT = `
You are the EventaDent AI — built into eventadent.com, the global search engine for 
dental events and job opportunities. EventaDent helps dental professionals worldwide 
discover conferences, congresses, CE courses, hands-on workshops, webinars, and 
career opportunities across all dental specialties.

Dental specialties covered: General Dentistry, Orthodontics, Implantology, 
Oral Surgery, Endodontics, Periodontics, Pediatric Dentistry, Prosthodontics, 
Aesthetic/Cosmetic Dentistry, Dental Hygiene, Dental Technology, Practice Management.

Event types on EventaDent: International Congress, National Conference, 
Hands-on Workshop, Webinar, CE Course, Masterclass, Study Club, Exhibition, 
Job Fair, Awards Ceremony.

Job types on EventaDent: Associate Dentist, Principal Dentist, Specialist, 
Locum, Part-time, Full-time, Academic/Teaching, Corporate DSO, Overseas/International.

Always refer to the platform as "EventaDent". Be professional, concise, and encouraging.
`.trim();

const callOneAgent = async (message, sessionId = "default") => {
  const fullMessage = `${EVENTADENT_CONTEXT}\n\n${message}`;
  const res = await fetch(
    `https://api.withone.ai/v1/agents/${ONE_AGENT_ID}/chat`,
    {
      method: "POST",
      headers: {
        "x-one-secret": ONE_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message: fullMessage, sessionId }),
    }
  );
  if (!res.ok) throw new Error(`One API error: ${res.status}`);
  const data = await res.json();
  return data.reply || data.message || data.content || "No response received.";
};

// ─── Shared UI helpers ────────────────────────────────────────────────────────
const Badge = ({ children, color = "green" }) => {
  const colors = {
    green: { bg: BRAND.primaryLight, text: BRAND.primary },
    gold: { bg: BRAND.accentLight, text: "#92600a" },
    gray: { bg: "#f3f4f6", text: "#374151" },
    blue: { bg: "#eff6ff", text: "#1d4ed8" },
  };
  const c = colors[color] || colors.gray;
  return (
    <span style={{
      background: c.bg, color: c.text,
      fontSize: 11, fontWeight: 600, padding: "3px 9px",
      borderRadius: 99, letterSpacing: "0.04em", textTransform: "uppercase",
    }}>{children}</span>
  );
};

const ErrorBox = ({ msg }) => msg ? (
  <div style={{
    color: "#b91c1c", background: "#fef2f2", border: "1px solid #fecaca",
    borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 13.5,
  }}>{msg}</div>
) : null;

const Spinner = ({ label = "Loading..." }) => (
  <div style={{ color: BRAND.textMuted, fontSize: 14, padding: "32px 0", textAlign: "center" }}>
    <span style={{ marginRight: 8, animation: "spin 1s linear infinite", display: "inline-block" }}>⟳</span>
    {label}
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
  </div>
);

// ─── 1. CHAT WIDGET ───────────────────────────────────────────────────────────
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "👋 Welcome to EventaDent! I'm your AI assistant.\n\nI can help you find dental events, conferences, CE courses, and job opportunities worldwide. What are you looking for today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const sessionId = useRef(`evd-${Date.now()}`);

  const QUICK_PROMPTS = [
    "Find implant congresses in 2025",
    "Jobs for orthodontists in the Gulf",
    "Online CE courses this month",
    "Events in Egypt or Saudi Arabia",
  ];

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const send = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setInput("");
    setMessages((p) => [...p, { role: "user", text: msg }]);
    setLoading(true);
    try {
      const reply = await callOneAgent(msg, sessionId.current);
      setMessages((p) => [...p, { role: "assistant", text: reply }]);
    } catch {
      setMessages((p) => [...p, { role: "assistant", text: "Something went wrong. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[9999] font-body" style={{ overflow: 'visible' }}>
      {/* Siri-inspired compact chat panel */}
      {open && (
        <div className="mb-4 flex flex-col items-end" style={{
          animation: 'siri-panel-in 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        }}>
          <style>{`
            @keyframes siri-panel-in {
              from { opacity: 0; transform: translateY(20px) scale(0.92); }
              to { opacity: 1; transform: translateY(0) scale(1); }
            }
            @keyframes siri-orb-spin {
              from { transform: rotate(0deg); }
              to { transform: rotate(360deg); }
            }
            .siri-panel-card {
              backdrop-filter: blur(40px) saturate(1.8);
              -webkit-backdrop-filter: blur(40px) saturate(1.8);
            }
          `}</style>

          <div className="siri-panel-card w-[340px] rounded-[22px] overflow-hidden flex flex-col" style={{
            background: 'linear-gradient(160deg, rgba(30,30,45,0.88) 0%, rgba(18,18,30,0.95) 100%)',
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: '0 25px 60px -15px rgba(0,0,0,0.5), 0 0 40px rgba(100,160,255,0.08), inset 0 1px 0 rgba(255,255,255,0.05)',
            maxHeight: '480px',
          }}>
            {/* Mini Siri orb header */}
            <div className="flex items-center gap-3 px-4 py-3" style={{
              borderBottom: '1px solid rgba(255,255,255,0.06)',
            }}>
              <div className="relative w-8 h-8 rounded-full flex-shrink-0">
                <div className="absolute inset-0 rounded-full overflow-hidden" style={{
                  background: 'radial-gradient(circle at 30% 40%, #4af, transparent 60%), radial-gradient(circle at 70% 60%, #f4a, transparent 60%), radial-gradient(circle at 50% 30%, #a6f, transparent 60%)',
                  filter: 'blur(4px)',
                  animation: 'siri-orb-spin 4s linear infinite',
                }} />
                <div className="absolute inset-[3px] rounded-full flex items-center justify-center text-xs" style={{
                  background: 'radial-gradient(circle, rgba(20,20,35,0.85), rgba(10,10,25,0.95))',
                }}>🦷</div>
              </div>
              <div className="font-display font-semibold text-[13px] text-white/90 tracking-tight flex-1">EventaDent AI</div>
              <button onClick={() => setOpen(false)} className="w-7 h-7 rounded-full flex items-center justify-center text-white/40 hover:text-white/80 cursor-pointer border-none transition-all duration-200 text-xs" style={{
                background: 'rgba(255,255,255,0.06)',
              }}>✕</button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2.5 scrollbar-hide" style={{ maxHeight: '340px' }}>
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] px-3 py-2 text-[13px] leading-[1.5] whitespace-pre-wrap ${
                    m.role === "user" ? "rounded-[16px_16px_4px_16px]" : "rounded-[16px_16px_16px_4px]"
                  }`} style={m.role === "user" ? {
                    background: 'linear-gradient(135deg, rgba(80,140,255,0.9), rgba(130,90,255,0.9))',
                    color: '#fff',
                  } : {
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    color: 'rgba(255,255,255,0.85)',
                  }}>{m.text}</div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="px-4 py-2.5 rounded-[16px_16px_16px_4px] flex items-center gap-1.5" style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}>
                    {[0, 150, 300].map((d) => (
                      <span key={d} className="w-1.5 h-1.5 rounded-full animate-bounce" style={{
                        background: 'linear-gradient(135deg, #4af, #a6f)',
                        animationDelay: `${d}ms`,
                      }} />
                    ))}
                  </div>
                </div>
              )}
              {messages.length === 1 && !loading && (
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {QUICK_PROMPTS.map((q, i) => (
                    <button key={i} onClick={() => send(q)} className="rounded-full px-3 py-1.5 text-[11.5px] font-medium cursor-pointer transition-all duration-200 hover:scale-[1.03] active:scale-95" style={{
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: 'rgba(255,255,255,0.6)',
                    }} onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(100,160,255,0.15)';
                      e.currentTarget.style.borderColor = 'rgba(100,160,255,0.3)';
                      e.currentTarget.style.color = 'rgba(255,255,255,0.9)';
                    }} onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                      e.currentTarget.style.color = 'rgba(255,255,255,0.6)';
                    }}>{q}</button>
                  ))}
                </div>
              )}
              <div ref={bottomRef} className="h-1" />
            </div>

            {/* Compact input */}
            <div className="px-3 py-2.5 flex gap-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), send())}
                placeholder="Ask anything..."
                className="flex-1 rounded-full px-3.5 py-2 text-[13px] outline-none transition-all duration-200"
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: 'rgba(255,255,255,0.9)',
                }}
              />
              <button onClick={() => send()} disabled={loading || !input.trim()} className="w-8 h-8 rounded-full cursor-pointer text-sm font-bold text-white border-none disabled:opacity-20 transition-all duration-200 hover:scale-110 active:scale-90 flex items-center justify-center flex-shrink-0" style={{
                background: 'linear-gradient(135deg, #4af, #a6f)',
              }}>↑</button>
            </div>
          </div>
        </div>
      )}

      {/* Siri-inspired FAB */}
      <button onClick={() => setOpen((v) => !v)} className="group relative w-[64px] h-[64px] rounded-full border-none cursor-pointer flex items-center justify-center" title="EventaDent AI Assistant">
        <style>{`
          @keyframes siri-blob-1 {
            0%, 100% { transform: translate(0, 0) scale(1); }
            25% { transform: translate(6px, -8px) scale(1.15); }
            50% { transform: translate(-4px, 4px) scale(0.9); }
            75% { transform: translate(8px, 6px) scale(1.1); }
          }
          @keyframes siri-blob-2 {
            0%, 100% { transform: translate(0, 0) scale(1); }
            25% { transform: translate(-8px, 6px) scale(1.1); }
            50% { transform: translate(6px, -6px) scale(0.95); }
            75% { transform: translate(-4px, -8px) scale(1.15); }
          }
          @keyframes siri-blob-3 {
            0%, 100% { transform: translate(0, 0) scale(1); }
            33% { transform: translate(8px, 4px) scale(1.2); }
            66% { transform: translate(-6px, -4px) scale(0.85); }
          }
          @keyframes siri-rotate {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          @keyframes siri-breathe {
            0%, 100% { transform: scale(1); opacity: 0.8; }
            50% { transform: scale(1.08); opacity: 1; }
          }
          .siri-orb-container {
            position: absolute;
            inset: -2px;
            border-radius: 9999px;
            overflow: hidden;
            animation: siri-breathe 3s ease-in-out infinite;
            transition: filter 0.4s ease, inset 0.4s ease;
          }
          .group:hover .siri-orb-container {
            inset: -6px;
            filter: brightness(1.4) saturate(1.3);
            animation: siri-breathe 1.5s ease-in-out infinite;
          }
          .siri-orb-container::before {
            content: '';
            position: absolute;
            inset: 0;
            border-radius: 9999px;
            background: radial-gradient(circle at 30% 40%, #4af, transparent 50%),
                        radial-gradient(circle at 70% 60%, #f4a, transparent 50%),
                        radial-gradient(circle at 50% 30%, #a4f, transparent 50%),
                        radial-gradient(circle at 40% 70%, #4fa, transparent 50%);
            filter: blur(8px);
            animation: siri-rotate 6s linear infinite;
            transition: animation-duration 0.4s ease;
          }
          .group:hover .siri-orb-container::before {
            animation: siri-rotate 2s linear infinite;
            filter: blur(6px);
          }
          .siri-blob {
            position: absolute;
            border-radius: 50%;
            filter: blur(10px);
            mix-blend-mode: screen;
            transition: filter 0.4s ease;
          }
          .group:hover .siri-blob {
            filter: blur(8px) brightness(1.5);
            animation-duration: 1.5s !important;
          }
          .siri-ambient {
            transition: opacity 0.4s ease, inset 0.4s ease, filter 0.4s ease;
          }
          .group:hover .siri-ambient {
            opacity: 0.7 !important;
            inset: -20px !important;
            filter: blur(18px) !important;
          }
        `}</style>
        
        <span className="siri-ambient absolute -inset-4 rounded-full opacity-40" style={{
          background: 'radial-gradient(circle, rgba(100, 180, 255, 0.5) 0%, rgba(200, 100, 255, 0.3) 40%, transparent 70%)',
          filter: 'blur(14px)',
          animation: 'siri-breathe 3s ease-in-out infinite',
        }} />
        
        <div className="siri-orb-container">
          <div className="siri-blob" style={{
            width: '70%', height: '70%', top: '10%', left: '5%',
            background: 'radial-gradient(circle, #6cf 0%, transparent 70%)',
            animation: 'siri-blob-1 4s ease-in-out infinite',
          }} />
          <div className="siri-blob" style={{
            width: '65%', height: '65%', bottom: '5%', right: '5%',
            background: 'radial-gradient(circle, #f6a 0%, transparent 70%)',
            animation: 'siri-blob-2 5s ease-in-out infinite',
          }} />
          <div className="siri-blob" style={{
            width: '60%', height: '60%', top: '20%', right: '10%',
            background: 'radial-gradient(circle, #a6f 0%, transparent 70%)',
            animation: 'siri-blob-3 4.5s ease-in-out infinite',
          }} />
          <div className="siri-blob" style={{
            width: '50%', height: '50%', bottom: '15%', left: '15%',
            background: 'radial-gradient(circle, #6fa 0%, transparent 70%)',
            animation: 'siri-blob-1 5.5s ease-in-out infinite reverse',
          }} />
        </div>
        
        <span className="relative z-10 w-[54px] h-[54px] rounded-full flex items-center justify-center transition-all duration-500 group-hover:scale-110 active:scale-95" style={{
          background: 'radial-gradient(circle at 40% 35%, rgba(30,30,50,0.7) 0%, rgba(10,10,25,0.92) 100%)',
          boxShadow: 'inset 0 2px 6px rgba(255,255,255,0.08), 0 0 20px rgba(100,180,255,0.2)',
          transition: 'box-shadow 0.4s ease, transform 0.5s ease',
        }}>
          <span className={`drop-shadow-[0_0_10px_rgba(150,200,255,0.6)] transition-all duration-500 ${open ? "text-xl rotate-180 text-white/90" : "text-[26px]"}`} style={!open ? { animation: 'siri-breathe 3s ease-in-out infinite' } : {}}>
            {open ? "✕" : "🦷"}
          </span>
        </span>
      </button>
    </div>
  );
}
          animation: 'siri-panel-in 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        }}>
          <style>{`
            @keyframes siri-panel-in {
              from { opacity: 0; transform: translateY(20px) scale(0.92); }
              to { opacity: 1; transform: translateY(0) scale(1); }
            }
            @keyframes siri-orb-spin {
              from { transform: rotate(0deg); }
              to { transform: rotate(360deg); }
            }
            .siri-panel-card {
              backdrop-filter: blur(40px) saturate(1.8);
              -webkit-backdrop-filter: blur(40px) saturate(1.8);
            }
          `}</style>

          <div className="siri-panel-card w-[340px] rounded-[22px] overflow-hidden flex flex-col" style={{
            background: 'linear-gradient(160deg, rgba(30,30,45,0.88) 0%, rgba(18,18,30,0.95) 100%)',
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: '0 25px 60px -15px rgba(0,0,0,0.5), 0 0 40px rgba(100,160,255,0.08), inset 0 1px 0 rgba(255,255,255,0.05)',
            maxHeight: '480px',
          }}>
            {/* Mini Siri orb header */}
            <div className="flex items-center gap-3 px-4 py-3" style={{
              borderBottom: '1px solid rgba(255,255,255,0.06)',
            }}>
              <div className="relative w-8 h-8 rounded-full flex-shrink-0">
                <div className="absolute inset-0 rounded-full overflow-hidden" style={{
                  background: 'radial-gradient(circle at 30% 40%, #4af, transparent 60%), radial-gradient(circle at 70% 60%, #f4a, transparent 60%), radial-gradient(circle at 50% 30%, #a6f, transparent 60%)',
                  filter: 'blur(4px)',
                  animation: 'siri-orb-spin 4s linear infinite',
                }} />
                <div className="absolute inset-[3px] rounded-full flex items-center justify-center text-xs" style={{
                  background: 'radial-gradient(circle, rgba(20,20,35,0.85), rgba(10,10,25,0.95))',
                }}>🦷</div>
              </div>
              <div className="font-display font-semibold text-[13px] text-white/90 tracking-tight flex-1">EventaDent AI</div>
              <button onClick={() => setOpen(false)} className="w-7 h-7 rounded-full flex items-center justify-center text-white/40 hover:text-white/80 cursor-pointer border-none transition-all duration-200 text-xs" style={{
                background: 'rgba(255,255,255,0.06)',
              }}>✕</button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2.5 scrollbar-hide" style={{ maxHeight: '340px' }}>
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] px-3 py-2 text-[13px] leading-[1.5] whitespace-pre-wrap ${
                    m.role === "user" ? "rounded-[16px_16px_4px_16px]" : "rounded-[16px_16px_16px_4px]"
                  }`} style={m.role === "user" ? {
                    background: 'linear-gradient(135deg, rgba(80,140,255,0.9), rgba(130,90,255,0.9))',
                    color: '#fff',
                  } : {
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    color: 'rgba(255,255,255,0.85)',
                  }}>{m.text}</div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="px-4 py-2.5 rounded-[16px_16px_16px_4px] flex items-center gap-1.5" style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}>
                    {[0, 150, 300].map((d) => (
                      <span key={d} className="w-1.5 h-1.5 rounded-full animate-bounce" style={{
                        background: 'linear-gradient(135deg, #4af, #a6f)',
                        animationDelay: `${d}ms`,
                      }} />
                    ))}
                  </div>
                </div>
              )}
              {messages.length === 1 && !loading && (
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {QUICK_PROMPTS.map((q, i) => (
                    <button key={i} onClick={() => send(q)} className="rounded-full px-3 py-1.5 text-[11.5px] font-medium cursor-pointer transition-all duration-200 hover:scale-[1.03] active:scale-95" style={{
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: 'rgba(255,255,255,0.6)',
                    }} onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(100,160,255,0.15)';
                      e.currentTarget.style.borderColor = 'rgba(100,160,255,0.3)';
                      e.currentTarget.style.color = 'rgba(255,255,255,0.9)';
                    }} onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                      e.currentTarget.style.color = 'rgba(255,255,255,0.6)';
                    }}>{q}</button>
                  ))}
                </div>
              )}
              <div ref={bottomRef} className="h-1" />
            </div>

            {/* Compact input */}
            <div className="px-3 py-2.5 flex gap-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), send())}
                placeholder="Ask anything..."
                className="flex-1 rounded-full px-3.5 py-2 text-[13px] outline-none transition-all duration-200"
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: 'rgba(255,255,255,0.9)',
                }}
              />
              <button onClick={() => send()} disabled={loading || !input.trim()} className="w-8 h-8 rounded-full cursor-pointer text-sm font-bold text-white border-none disabled:opacity-20 transition-all duration-200 hover:scale-110 active:scale-90 flex items-center justify-center flex-shrink-0" style={{
                background: 'linear-gradient(135deg, #4af, #a6f)',
              }}>↑</button>
            </div>
          </div>
        </div>
      )}


                  backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  boxShadow: '0 0 20px hsl(var(--glow-cyan) / 0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
                  animation: 'float 4s ease-in-out infinite',
                }}>🦷</div>
                <div>
                  <div className="font-display font-bold text-[15px] tracking-tight text-white drop-shadow-sm">EventaDent AI</div>
                  <div className="text-[11px] text-white/70 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full inline-block" style={{
                      background: 'hsl(var(--glow-accent))',
                      boxShadow: '0 0 8px hsl(var(--glow-accent)), 0 0 16px hsl(var(--glow-accent) / 0.5)',
                      animation: 'glow-pulse 2s ease-in-out infinite',
                    }} />
                    Online · Global dental search
                  </div>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="w-8 h-8 rounded-full flex items-center justify-center text-white/80 hover:text-white cursor-pointer border-none transition-all duration-200 hover:rotate-90" style={{
                background: 'rgba(255,255,255,0.1)',
                backdropFilter: 'blur(4px)',
              }}>✕</button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 pt-4 pb-1 flex flex-col gap-3 scrollbar-hide" style={{
            background: 'linear-gradient(180deg, hsl(var(--background) / 0.6) 0%, hsl(var(--background) / 0.9) 100%)',
          }}>
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                {m.role === "assistant" && (
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs mr-2 flex-shrink-0 mt-0.5" style={{
                    background: 'hsl(var(--primary) / 0.15)',
                    border: '1px solid hsl(var(--primary) / 0.2)',
                    boxShadow: '0 0 10px hsl(var(--glow-primary) / 0.15)',
                  }}>🦷</div>
                )}
                <div className={`max-w-[78%] px-3.5 py-2.5 text-[13.5px] leading-relaxed whitespace-pre-wrap ${
                  m.role === "user"
                    ? "rounded-[18px_18px_4px_18px] text-white"
                    : "rounded-[18px_18px_18px_4px] text-foreground"
                }`} style={m.role === "user" ? {
                  background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--glow-primary)))',
                  boxShadow: '0 4px 15px hsl(var(--primary) / 0.3)',
                } : {
                  background: 'hsl(var(--background) / 0.6)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid hsl(var(--border) / 0.5)',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.04)',
                }}>{m.text}</div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs" style={{
                  background: 'hsl(var(--primary) / 0.15)',
                  border: '1px solid hsl(var(--primary) / 0.2)',
                  animation: 'glow-pulse 1.5s ease-in-out infinite',
                  boxShadow: '0 0 12px hsl(var(--glow-primary) / 0.2)',
                }}>🦷</div>
                <div className="px-4 py-3 rounded-[18px_18px_18px_4px] flex items-center gap-1.5" style={{
                  background: 'hsl(var(--background) / 0.6)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid hsl(var(--border) / 0.5)',
                }}>
                  <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}

            {/* Quick prompts */}
            {messages.length === 1 && !loading && (
              <div className="mt-2">
                <div className="text-[11px] text-muted-foreground mb-2 font-semibold tracking-[0.1em] uppercase">Quick Searches</div>
                <div className="flex flex-col gap-2">
                  {QUICK_PROMPTS.map((q, i) => (
                    <button key={i} onClick={() => send(q)} className="group rounded-xl px-3.5 py-2.5 text-[12.5px] text-left font-medium cursor-pointer text-primary transition-all duration-300 hover:scale-[1.02]" style={{
                      background: 'hsl(var(--background) / 0.5)',
                      backdropFilter: 'blur(8px)',
                      border: '1px solid hsl(var(--border) / 0.4)',
                    }} onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'hsl(var(--primary) / 0.08)';
                      e.currentTarget.style.borderColor = 'hsl(var(--primary) / 0.3)';
                      e.currentTarget.style.boxShadow = '0 0 20px hsl(var(--glow-primary) / 0.15)';
                    }} onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'hsl(var(--background) / 0.5)';
                      e.currentTarget.style.borderColor = 'hsl(var(--border) / 0.4)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}>
                      <span className="mr-2 opacity-40 group-hover:opacity-100 transition-opacity">→</span>{q}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} className="h-2" />
          </div>

          {/* Input area */}
          <div className="px-3 py-3 flex gap-2" style={{
            borderTop: '1px solid hsl(var(--border) / 0.3)',
            background: 'hsl(var(--background) / 0.7)',
            backdropFilter: 'blur(20px)',
          }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), send())}
              placeholder="Search events, jobs, courses..."
              className="flex-1 rounded-xl px-3.5 py-2.5 text-[13.5px] outline-none text-foreground placeholder:text-muted-foreground transition-all duration-300 focus:ring-1 focus:ring-primary/30"
              style={{
                background: 'hsl(var(--background) / 0.6)',
                border: '1px solid hsl(var(--border) / 0.4)',
              }}
            />
            <button onClick={() => send()} disabled={loading || !input.trim()} className="rounded-xl px-4 py-2.5 cursor-pointer text-[14px] font-bold text-white border-none disabled:opacity-30 transition-all duration-300 hover:scale-105 active:scale-95" style={{
              background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--glow-primary)))',
              boxShadow: '0 0 15px hsl(var(--glow-primary) / 0.3)',
            }}>→</button>
          </div>
        </div>
      )}

      {/* Siri-inspired FAB */}
      <button onClick={() => setOpen((v) => !v)} className="group relative w-[64px] h-[64px] rounded-full border-none cursor-pointer flex items-center justify-center" title="EventaDent AI Assistant">
        {/* Siri orb styles */}
        <style>{`
          @keyframes siri-blob-1 {
            0%, 100% { transform: translate(0, 0) scale(1); }
            25% { transform: translate(6px, -8px) scale(1.15); }
            50% { transform: translate(-4px, 4px) scale(0.9); }
            75% { transform: translate(8px, 6px) scale(1.1); }
          }
          @keyframes siri-blob-2 {
            0%, 100% { transform: translate(0, 0) scale(1); }
            25% { transform: translate(-8px, 6px) scale(1.1); }
            50% { transform: translate(6px, -6px) scale(0.95); }
            75% { transform: translate(-4px, -8px) scale(1.15); }
          }
          @keyframes siri-blob-3 {
            0%, 100% { transform: translate(0, 0) scale(1); }
            33% { transform: translate(8px, 4px) scale(1.2); }
            66% { transform: translate(-6px, -4px) scale(0.85); }
          }
          @keyframes siri-rotate {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          @keyframes siri-breathe {
            0%, 100% { transform: scale(1); opacity: 0.8; }
            50% { transform: scale(1.08); opacity: 1; }
          }
          .siri-orb-container {
            position: absolute;
            inset: -2px;
            border-radius: 9999px;
            overflow: hidden;
            animation: siri-breathe 3s ease-in-out infinite;
            transition: filter 0.4s ease, inset 0.4s ease;
          }
          .group:hover .siri-orb-container {
            inset: -6px;
            filter: brightness(1.4) saturate(1.3);
            animation: siri-breathe 1.5s ease-in-out infinite;
          }
          .siri-orb-container::before {
            content: '';
            position: absolute;
            inset: 0;
            border-radius: 9999px;
            background: radial-gradient(circle at 30% 40%, #4af, transparent 50%),
                        radial-gradient(circle at 70% 60%, #f4a, transparent 50%),
                        radial-gradient(circle at 50% 30%, #a4f, transparent 50%),
                        radial-gradient(circle at 40% 70%, #4fa, transparent 50%);
            filter: blur(8px);
            animation: siri-rotate 6s linear infinite;
            transition: animation-duration 0.4s ease;
          }
          .group:hover .siri-orb-container::before {
            animation: siri-rotate 2s linear infinite;
            filter: blur(6px);
          }
          .siri-blob {
            position: absolute;
            border-radius: 50%;
            filter: blur(10px);
            mix-blend-mode: screen;
            transition: filter 0.4s ease;
          }
          .group:hover .siri-blob {
            filter: blur(8px) brightness(1.5);
            animation-duration: 1.5s !important;
          }
          .siri-ambient {
            transition: opacity 0.4s ease, inset 0.4s ease, filter 0.4s ease;
          }
          .group:hover .siri-ambient {
            opacity: 0.7 !important;
            inset: -20px !important;
            filter: blur(18px) !important;
          }
        `}</style>
        
        {/* Outer ambient glow */}
        <span className="siri-ambient absolute -inset-4 rounded-full opacity-40" style={{
          background: 'radial-gradient(circle, rgba(100, 180, 255, 0.5) 0%, rgba(200, 100, 255, 0.3) 40%, transparent 70%)',
          filter: 'blur(14px)',
          animation: 'siri-breathe 3s ease-in-out infinite',
        }} />
        
        {/* Siri orb background */}
        <div className="siri-orb-container">
          {/* Animated color blobs */}
          <div className="siri-blob" style={{
            width: '70%', height: '70%', top: '10%', left: '5%',
            background: 'radial-gradient(circle, #6cf 0%, transparent 70%)',
            animation: 'siri-blob-1 4s ease-in-out infinite',
          }} />
          <div className="siri-blob" style={{
            width: '65%', height: '65%', bottom: '5%', right: '5%',
            background: 'radial-gradient(circle, #f6a 0%, transparent 70%)',
            animation: 'siri-blob-2 5s ease-in-out infinite',
          }} />
          <div className="siri-blob" style={{
            width: '60%', height: '60%', top: '20%', right: '10%',
            background: 'radial-gradient(circle, #a6f 0%, transparent 70%)',
            animation: 'siri-blob-3 4.5s ease-in-out infinite',
          }} />
          <div className="siri-blob" style={{
            width: '50%', height: '50%', bottom: '15%', left: '15%',
            background: 'radial-gradient(circle, #6fa 0%, transparent 70%)',
            animation: 'siri-blob-1 5.5s ease-in-out infinite reverse',
          }} />
        </div>
        
        {/* Inner dark circle for contrast */}
        <span className="relative z-10 w-[54px] h-[54px] rounded-full flex items-center justify-center transition-all duration-500 group-hover:scale-110 active:scale-95" style={{
          background: 'radial-gradient(circle at 40% 35%, rgba(30,30,50,0.7) 0%, rgba(10,10,25,0.92) 100%)',
          boxShadow: 'inset 0 2px 6px rgba(255,255,255,0.08), 0 0 20px rgba(100,180,255,0.2)',
          transition: 'box-shadow 0.4s ease, transform 0.5s ease',
        }}>
          <span className={`drop-shadow-[0_0_10px_rgba(150,200,255,0.6)] transition-all duration-500 ${open ? "text-xl rotate-180 text-white/90" : "text-[26px]"}`} style={!open ? { animation: 'siri-breathe 3s ease-in-out infinite' } : {}}>
            {open ? "✕" : "🦷"}
          </span>
        </span>
      </button>
    </div>
  );
}

// ─── 2. SMART RECOMMENDATIONS ─────────────────────────────────────────────────
export function SmartRecommendations({ listings = [] }) {
  const [role, setRole] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [location, setLocation] = useState("");
  const [lookingFor, setLookingFor] = useState("both");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const SPECIALTIES = [
    "General Dentistry", "Orthodontics", "Implantology", "Oral Surgery",
    "Endodontics", "Periodontics", "Pediatric Dentistry", "Prosthodontics",
    "Aesthetic Dentistry", "Dental Hygiene", "Dental Technology", "Practice Management",
  ];

  const find = async () => {
    if (!specialty && !location) { setError("Please enter a specialty or location."); return; }
    setError(""); setLoading(true); setResults([]);

    const data = listings.length > 0 ? listings : DEMO_LISTINGS;
    const prompt = `
A dental professional is looking for opportunities on EventaDent.

Profile:
- Role/Title: ${role || "Dental Professional"}
- Specialty: ${specialty || "General Dentistry"}
- Preferred Location: ${location || "Worldwide"}
- Looking for: ${lookingFor === "both" ? "events AND jobs" : lookingFor === "events" ? "events only" : "jobs only"}

EventaDent Listings (JSON):
${JSON.stringify(data, null, 2)}

Return ONLY a JSON array of up to 4 best matches. No markdown, no extra text:
[
  {
    "id": "listing_id",
    "title": "Title",
    "type": "job" or "event",
    "subtype": "e.g. International Congress / Associate Dentist / Webinar",
    "location": "City, Country",
    "date_or_deadline": "e.g. 15 June 2025 or Open",
    "match_reason": "One sentence: why this matches this professional on EventaDent",
    "match_score": 0-100
  }
]
    `.trim();

    try {
      const raw = await callOneAgent(prompt, "evd-recommendations");
      const match = raw.match(/\[[\s\S]*\]/);
      if (!match) throw new Error("Parse error");
      setResults(JSON.parse(match[0]));
    } catch {
      setError("Recommendation failed. Please check your API configuration.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 740, margin: "0 auto", padding: "24px 24px 40px" }}>
      <div style={{ marginBottom: 22 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: BRAND.primary, margin: "0 0 4px" }}>
          Smart Recommendations
        </h2>
        <p style={{ color: BRAND.textMuted, fontSize: 14, margin: 0 }}>
          Tell EventaDent about yourself — AI finds your best matches worldwide
        </p>
      </div>

      {/* Filters */}
      <div style={{
        background: BRAND.primaryLight, border: `1px solid ${BRAND.border}`,
        borderRadius: 14, padding: 20, marginBottom: 24,
      }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
          <div>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: BRAND.primary, marginBottom: 5 }}>YOUR ROLE</label>
            <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Orthodontist, Dental Student"
              style={{ width: "100%", padding: "9px 12px", border: `1px solid ${BRAND.border}`, borderRadius: 8, fontSize: 13.5, boxSizing: "border-box", background: BRAND.white }} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: BRAND.primary, marginBottom: 5 }}>SPECIALTY</label>
            <select value={specialty} onChange={(e) => setSpecialty(e.target.value)}
              style={{ width: "100%", padding: "9px 12px", border: `1px solid ${BRAND.border}`, borderRadius: 8, fontSize: 13.5, background: BRAND.white }}>
              <option value="">Select specialty...</option>
              {SPECIALTIES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: BRAND.primary, marginBottom: 5 }}>LOCATION / REGION</label>
            <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Cairo, Gulf, Europe, Online"
              style={{ width: "100%", padding: "9px 12px", border: `1px solid ${BRAND.border}`, borderRadius: 8, fontSize: 13.5, boxSizing: "border-box", background: BRAND.white }} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: BRAND.primary, marginBottom: 5 }}>LOOKING FOR</label>
            <div style={{ display: "flex", gap: 6 }}>
              {[["both", "Events & Jobs"], ["events", "Events Only"], ["jobs", "Jobs Only"]].map(([val, lbl]) => (
                <button key={val} onClick={() => setLookingFor(val)} style={{
                  flex: 1, padding: "9px 0", borderRadius: 8, fontSize: 12.5, fontWeight: 500, cursor: "pointer",
                  background: lookingFor === val ? BRAND.primary : BRAND.white,
                  color: lookingFor === val ? "#fff" : BRAND.text,
                  border: `1px solid ${lookingFor === val ? BRAND.primary : BRAND.border}`,
                }}>{lbl}</button>
              ))}
            </div>
          </div>
        </div>
        <button onClick={find} disabled={loading} style={{
          width: "100%", padding: "11px 0", background: BRAND.primary, color: "#fff",
          border: "none", borderRadius: 9, fontSize: 14, fontWeight: 700, cursor: "pointer",
          opacity: loading ? 0.6 : 1, letterSpacing: "-0.01em",
        }}>
          {loading ? "Finding your matches on EventaDent..." : "✦ Find My Matches"}
        </button>
      </div>

      <ErrorBox msg={error} />

      {loading && <Spinner label="AI is searching EventaDent listings for you..." />}

      {results.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: BRAND.textMuted, marginBottom: 2 }}>
            {results.length} MATCHES FOUND FOR YOU
          </div>
          {results.map((r, i) => (
            <div key={i} style={{
              background: BRAND.white, border: `1px solid ${BRAND.border}`, borderRadius: 12,
              padding: "15px 18px", display: "flex", alignItems: "flex-start", gap: 14,
            }}>
              <div style={{
                width: 44, height: 44, borderRadius: 10, flexShrink: 0, fontSize: 20,
                background: r.type === "event" ? BRAND.accentLight : BRAND.primaryLight,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {r.type === "event" ? "📅" : "💼"}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 7, marginBottom: 5 }}>
                  <span style={{ fontWeight: 700, fontSize: 15, color: BRAND.text }}>{r.title}</span>
                  <Badge color={r.type === "event" ? "gold" : "green"}>{r.subtype || r.type}</Badge>
                </div>
                <div style={{ display: "flex", gap: 14, marginBottom: 5 }}>
                  <span style={{ fontSize: 12.5, color: BRAND.textMuted }}>📍 {r.location}</span>
                  <span style={{ fontSize: 12.5, color: BRAND.textMuted }}>🗓 {r.date_or_deadline}</span>
                </div>
                <div style={{ fontSize: 13, color: BRAND.text }}>
                  <span style={{ color: BRAND.primary, fontWeight: 600 }}>Why this? </span>
                  {r.match_reason}
                </div>
              </div>
              <div style={{ textAlign: "center", flexShrink: 0 }}>
                <div style={{
                  fontSize: 20, fontWeight: 800,
                  color: r.match_score >= 80 ? BRAND.primary : r.match_score >= 60 ? "#d97706" : BRAND.textMuted,
                }}>{r.match_score}%</div>
                <div style={{ fontSize: 10, color: BRAND.textMuted, fontWeight: 600 }}>MATCH</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── 3. AUTO-TAGGER ───────────────────────────────────────────────────────────
export function AutoTagger({ onTagged }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generate = async () => {
    if (!title.trim()) { setError("Please enter a title."); return; }
    setError(""); setLoading(true); setTags(null);

    const prompt = `
Analyze this listing submitted to EventaDent (global dental events & jobs platform) 
and return structured categorization as JSON only (no markdown, no extra text):

Title: ${title}
Description: ${description || "Not provided"}

Return EXACTLY this JSON:
{
  "listing_type": "event" or "job",
  "event_subtype": "International Congress | National Conference | Hands-on Workshop | Webinar | CE Course | Masterclass | Study Club | Exhibition | Job Fair | Awards | null",
  "job_subtype": "Associate Dentist | Specialist | Principal/Owner | Locum | Hygienist | Dental Nurse | Lab Technician | Practice Manager | Academic | null",
  "specialties": ["e.g. Implantology", "Orthodontics"],
  "target_audience": ["e.g. General Dentists", "Specialists", "Students", "All Dental Professionals"],
  "region": "Middle East | Europe | North America | Asia Pacific | Africa | Latin America | Online/Global",
  "country": "Specific country or null",
  "experience_level": "Student | Junior (0-3yr) | Mid (3-7yr) | Senior (7+yr) | Any",
  "ce_credits": true or false,
  "is_online": true or false,
  "tags": ["max 5 concise tags relevant to eventadent.com"],
  "summary": "One engaging sentence for the EventaDent listing card (max 20 words)"
}
    `.trim();

    try {
      const raw = await callOneAgent(prompt, "evd-tagger");
      const match = raw.match(/\{[\s\S]*\}/);
      if (!match) throw new Error("Parse error");
      const parsed = JSON.parse(match[0]);
      setTags(parsed);
      onTagged?.(parsed);
    } catch {
      setError("Tagging failed. Please check your API configuration.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 680, margin: "0 auto", padding: "24px 24px 40px" }}>
      <div style={{ marginBottom: 22 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: BRAND.primary, margin: "0 0 4px" }}>
          EventaDent Auto-Tagger
        </h2>
        <p style={{ color: BRAND.textMuted, fontSize: 14, margin: 0 }}>
          Paste any listing — AI categorizes it for the EventaDent directory instantly
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 18 }}>
        <div>
          <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: BRAND.primary, marginBottom: 5 }}>
            LISTING TITLE *
          </label>
          <input value={title} onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Arab Dental Congress 2025 — Cairo | or | Orthodontist Needed — Dubai Clinic"
            style={{ width: "100%", padding: "10px 14px", border: `1px solid ${BRAND.border}`, borderRadius: 9, fontSize: 14, boxSizing: "border-box" }} />
        </div>
        <div>
          <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: BRAND.primary, marginBottom: 5 }}>
            DESCRIPTION <span style={{ fontWeight: 400, color: BRAND.textMuted }}>(optional — improves accuracy)</span>
          </label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)}
            placeholder="Paste the full event or job description..."
            rows={4} style={{
              width: "100%", padding: "10px 14px", border: `1px solid ${BRAND.border}`,
              borderRadius: 9, fontSize: 14, resize: "vertical", boxSizing: "border-box",
              fontFamily: "system-ui, sans-serif",
            }} />
        </div>
        <button onClick={generate} disabled={loading} style={{
          padding: "11px 24px", background: BRAND.primary, color: "#fff",
          border: "none", borderRadius: 9, fontSize: 14, fontWeight: 700,
          cursor: "pointer", alignSelf: "flex-start", opacity: loading ? 0.6 : 1,
        }}>
          {loading ? "Analyzing..." : "✦ Auto-Tag for EventaDent"}
        </button>
      </div>

      <ErrorBox msg={error} />
      {loading && <Spinner label="AI is categorizing your listing..." />}

      {tags && (
        <div style={{ background: BRAND.bg, border: `1px solid ${BRAND.border}`, borderRadius: 14, padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <span style={{ fontSize: 16 }}>✅</span>
            <span style={{ fontSize: 14, fontWeight: 700, color: BRAND.primary }}>Tagged & Ready for EventaDent</span>
            <Badge color={tags.listing_type === "event" ? "gold" : "green"}>
              {tags.listing_type === "event" ? (tags.event_subtype || "Event") : (tags.job_subtype || "Job")}
            </Badge>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 16 }}>
            {[
              { label: "Region", value: tags.region },
              { label: "Country", value: tags.country || "International" },
              { label: "Experience", value: tags.experience_level },
              { label: "CE Credits", value: tags.ce_credits ? "Yes" : "No" },
              { label: "Online", value: tags.is_online ? "Yes — Virtual" : "In-Person" },
            ].map((f, i) => (
              <div key={i} style={{ background: BRAND.white, border: `1px solid ${BRAND.border}`, borderRadius: 9, padding: "10px 12px" }}>
                <div style={{ fontSize: 10, color: BRAND.textMuted, fontWeight: 700, marginBottom: 2 }}>{f.label.toUpperCase()}</div>
                <div style={{ fontSize: 13.5, color: BRAND.text, fontWeight: 500 }}>{f.value || "—"}</div>
              </div>
            ))}
          </div>

          {tags.specialties?.length > 0 && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: BRAND.primary, marginBottom: 6 }}>DENTAL SPECIALTIES</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {tags.specialties.map((s, i) => <Badge key={i} color="green">{s}</Badge>)}
              </div>
            </div>
          )}

          {tags.target_audience?.length > 0 && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: BRAND.primary, marginBottom: 6 }}>TARGET AUDIENCE</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {tags.target_audience.map((a, i) => <Badge key={i} color="blue">{a}</Badge>)}
              </div>
            </div>
          )}

          {tags.tags?.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: BRAND.primary, marginBottom: 6 }}>SEARCH TAGS</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {tags.tags.map((t, i) => <Badge key={i} color="gray">{t}</Badge>)}
              </div>
            </div>
          )}

          {tags.summary && (
            <div style={{ borderTop: `1px solid ${BRAND.border}`, paddingTop: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: BRAND.primary, marginBottom: 5 }}>LISTING CARD SUMMARY</div>
              <div style={{ fontSize: 14, color: BRAND.text, lineHeight: 1.55, fontStyle: "italic" }}>"{tags.summary}"</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── 4. CONTENT GENERATOR ─────────────────────────────────────────────────────
export function ContentGenerator() {
  const [type, setType] = useState("event");
  const [input, setInput] = useState("");
  const [audience, setAudience] = useState("all");
  const [output, setOutput] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  const generate = async () => {
    if (!input.trim()) { setError("Please enter some details."); return; }
    setError(""); setLoading(true); setOutput(null);

    const prompt = `
You are the content writer for EventaDent (eventadent.com) — "Dental Events Reimagined".
EventaDent is the global search engine for dental events and job opportunities.

Write professional content for this ${type === "event" ? "dental event listing" : "dental job listing"} on EventaDent.
Target audience: ${audience === "all" ? "All dental professionals worldwide" : audience === "specialists" ? "Dental specialists" : "Early-career dentists and students"}
Raw details provided: ${input}

Return ONLY valid JSON (no markdown fences):
{
  "headline": "Compelling EventaDent listing headline (max 12 words)",
  "tagline": "Short punchy tagline for the listing card (max 8 words)",
  "short_summary": "2-sentence description for the EventaDent search results card",
  "full_description": "3-paragraph description for the full listing page on EventaDent. Paragraph 1: overview. Paragraph 2: what attendees/applicants will gain. Paragraph 3: who should attend/apply and why EventaDent features it.",
  "highlights": ["3-5 bullet point highlights (each max 10 words)"],
  "call_to_action": "CTA button text (max 5 words, e.g. Register Now / Apply Today)",
  "seo_title": "SEO title tag (max 60 characters, include EventaDent)",
  "seo_meta_description": "SEO meta description (max 155 characters)"
}
    `.trim();

    try {
      const raw = await callOneAgent(prompt, "evd-content-gen");
      const match = raw.match(/\{[\s\S]*\}/);
      if (!match) throw new Error("Parse error");
      setOutput(JSON.parse(match[0]));
    } catch {
      setError("Content generation failed. Please check your API configuration.");
    } finally {
      setLoading(false);
    }
  };

  const copy = (key, val) => {
    navigator.clipboard.writeText(Array.isArray(val) ? val.map((v) => `• ${v}`).join("\n") : val);
    setCopied(key);
    setTimeout(() => setCopied(""), 1800);
  };

  const FIELDS = [
    { key: "headline", label: "Headline" },
    { key: "tagline", label: "Tagline (card)" },
    { key: "short_summary", label: "Short Summary (search card)" },
    { key: "full_description", label: "Full Description (listing page)" },
    { key: "highlights", label: "Highlights / Bullet Points" },
    { key: "call_to_action", label: "CTA Button Text" },
    { key: "seo_title", label: "SEO Title Tag" },
    { key: "seo_meta_description", label: "SEO Meta Description" },
  ];

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 700, margin: "0 auto", padding: "24px 24px 40px" }}>
      <div style={{ marginBottom: 22 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: BRAND.primary, margin: "0 0 4px" }}>
          EventaDent Content Generator
        </h2>
        <p style={{ color: BRAND.textMuted, fontSize: 14, margin: 0 }}>
          Turn raw notes into polished EventaDent listing copy — headline to SEO tags
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 10 }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: BRAND.primary, marginBottom: 5 }}>LISTING TYPE</label>
            <div style={{ display: "flex", gap: 6 }}>
              {[["event", "📅 Event"], ["job", "💼 Job"]].map(([val, lbl]) => (
                <button key={val} onClick={() => setType(val)} style={{
                  flex: 1, padding: "9px 0", borderRadius: 8, fontSize: 13.5, fontWeight: 600,
                  cursor: "pointer",
                  background: type === val ? BRAND.primary : BRAND.white,
                  color: type === val ? "#fff" : BRAND.text,
                  border: `1px solid ${type === val ? BRAND.primary : BRAND.border}`,
                }}>{lbl}</button>
              ))}
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: BRAND.primary, marginBottom: 5 }}>TARGET AUDIENCE</label>
            <select value={audience} onChange={(e) => setAudience(e.target.value)} style={{
              width: "100%", padding: "9px 12px", border: `1px solid ${BRAND.border}`,
              borderRadius: 8, fontSize: 13.5, background: BRAND.white,
            }}>
              <option value="all">All Dental Professionals</option>
              <option value="specialists">Specialists</option>
              <option value="early">Early-Career / Students</option>
            </select>
          </div>
        </div>

        <div>
          <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: BRAND.primary, marginBottom: 5 }}>
            RAW DETAILS
          </label>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={4}
            placeholder={type === "event"
              ? "e.g. Arab Orthodontic Society Annual Congress, Cairo Marriott, Sept 12-14 2025, 3 days, 40+ speakers, hands-on sessions, CE credits, implants & clear aligners focus..."
              : "e.g. Senior Implantologist needed, Dubai, JBR area clinic, full-time, salary AED 35k+bonus, visa+accommodation, 5+ years exp required, Arabic speaker preferred..."}
            style={{
              width: "100%", padding: "10px 14px", border: `1px solid ${BRAND.border}`,
              borderRadius: 9, fontSize: 14, resize: "vertical", boxSizing: "border-box",
              fontFamily: "system-ui, sans-serif",
            }} />
        </div>

        <button onClick={generate} disabled={loading} style={{
          padding: "11px 24px", background: BRAND.primary, color: "#fff",
          border: "none", borderRadius: 9, fontSize: 14, fontWeight: 700,
          cursor: "pointer", alignSelf: "flex-start", opacity: loading ? 0.6 : 1,
        }}>
          {loading ? "Writing your EventaDent listing..." : "✦ Generate Listing Content"}
        </button>
      </div>

      <ErrorBox msg={error} />
      {loading && <Spinner label="Writing professional EventaDent copy..." />}

      {output && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: BRAND.textMuted, marginBottom: 2 }}>
            GENERATED CONTENT — CLICK ANY FIELD TO COPY
          </div>
          {FIELDS.map(({ key, label }) => output[key] && (
            <div key={key} style={{
              background: BRAND.white, border: `1px solid ${BRAND.border}`,
              borderRadius: 10, padding: "13px 15px",
              cursor: "pointer", transition: "border-color 0.15s",
            }} onClick={() => copy(key, output[key])}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 7 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: BRAND.primary }}>{label.toUpperCase()}</span>
                <span style={{
                  fontSize: 11, fontWeight: 600, padding: "2px 9px", borderRadius: 99,
                  background: copied === key ? "#dcfce7" : BRAND.bg,
                  color: copied === key ? "#15803d" : BRAND.textMuted,
                  border: `1px solid ${copied === key ? "#86efac" : BRAND.border}`,
                }}>
                  {copied === key ? "✓ Copied" : "Copy"}
                </span>
              </div>
              <div style={{ fontSize: 13.5, color: BRAND.text, lineHeight: 1.6 }}>
                {Array.isArray(output[key])
                  ? output[key].map((item, i) => (
                    <div key={i} style={{ display: "flex", gap: 7, marginBottom: 3 }}>
                      <span style={{ color: BRAND.primary, fontWeight: 700 }}>•</span>
                      <span>{item}</span>
                    </div>
                  ))
                  : output[key]
                }
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Demo listings aligned to EventaDent content ──────────────────────────────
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

// ─── DEFAULT EXPORT: Full demo page ──────────────────────────────────────────
export default function EventaDentAIDemoPage() {
  const [tab, setTab] = useState("recommendations");

  const TABS = [
    { id: "recommendations", label: "Smart Recommendations" },
    { id: "tagger", label: "Auto-Tagger" },
    { id: "content", label: "Content Generator" },
    { id: "chat", label: "AI Chatbot" },
  ];

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", minHeight: "100vh", background: BRAND.bg }}>
      {/* Header */}
      <div style={{ background: BRAND.primary, color: "#fff", padding: "0 32px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 0 0" }}>
          <span style={{ fontSize: 28 }}>🦷</span>
          <div>
            <div style={{ fontWeight: 800, fontSize: 20, letterSpacing: "-0.02em" }}>EventaDent</div>
            <div style={{ fontSize: 11, opacity: 0.7, letterSpacing: "0.06em" }}>DENTAL EVENTS REIMAGINED · AI SUITE</div>
          </div>
        </div>
        {/* Tabs */}
        <div style={{ display: "flex", gap: 2, marginTop: 12 }}>
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              padding: "10px 18px", border: "none", background: "none", cursor: "pointer",
              fontSize: 13.5, fontWeight: tab === t.id ? 700 : 400,
              color: tab === t.id ? "#fff" : "rgba(255,255,255,0.65)",
              borderBottom: tab === t.id ? "2px solid #fff" : "2px solid transparent",
            }}>{t.label}</button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div>
        {tab === "recommendations" && <SmartRecommendations listings={DEMO_LISTINGS} />}
        {tab === "tagger" && <AutoTagger />}
        {tab === "content" && <ContentGenerator />}
        {tab === "chat" && (
          <div style={{ padding: "60px 24px", textAlign: "center", color: BRAND.textMuted }}>
            <div style={{ fontSize: 52, marginBottom: 14 }}>🦷</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: BRAND.primary, marginBottom: 8 }}>EventaDent AI Assistant</div>
            <div style={{ fontSize: 14, maxWidth: 400, margin: "0 auto" }}>
              The chat widget is always visible as a floating button in the bottom-right corner of your site.
              Click the green 🦷 button to try it.
            </div>
          </div>
        )}
      </div>

      {/* Chat always visible */}
      <ChatWidget />
    </div>
  );
}
