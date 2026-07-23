import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, User, ChevronDown, Check, Loader2 } from 'lucide-react';
import { addSubscriber } from '@/data/subscribers';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

const ROLES = ['Dentist', 'Dental Hygienist', 'Practice Manager', 'Dental Student', 'Industry Professional', 'Other'];
const INTERESTS = ['Conferences & Summits', 'Hands-on Workshops', 'Webinars & Online Events', 'Trade Shows & Exhibitions', 'CE/CPD Courses'];
const JOB_INTERESTS = ['Clinical Positions', 'Academic & Research', 'Practice Management', 'Dental Industry', 'Equipment & Sales', 'Locum / Temporary'];
const REGIONS = ['Global Events', 'North America', 'Europe', 'Middle East & Africa', 'Asia Pacific', 'Latin America'];
const FREQUENCIES = [
  { value: 'weekly', label: 'Weekly Digest', desc: 'Recommended' },
  { value: 'monthly', label: 'Monthly Roundup', desc: '' },
  { value: 'immediate', label: 'Immediate', desc: 'As events are added' },
];

interface Props {
  compact?: boolean;
  onSuccess?: () => void;
}

export default function NewsletterSubscription({ compact = false, onSuccess }: Props) {
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [role, setRole] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [jobInterests, setJobInterests] = useState<string[]>([]);
  const [region, setRegion] = useState('Global Events');
  const [frequency, setFrequency] = useState('weekly');
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Valid email required';
    if (!firstName || firstName.length < 2) e.firstName = 'First name required (min 2 chars)';
    if (!role) e.role = 'Select your role';
    if (interests.length === 0) e.interests = 'Select at least one interest';
    if (!consent) e.consent = 'You must agree to receive communications';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);

    // Persist to Lovable Cloud so weekly digests can email the subscriber.
    const { error: cloudErr } = await supabase.from('newsletter_subscribers').insert({
      email,
      first_name: firstName,
      last_name: lastName || null,
      professional_role: role,
      event_interests: interests,
      geographic_interest: region,
      notification_frequency: frequency,
    });

    // Keep local admin list in sync (dedupe handled by localStorage helper).
    const result = addSubscriber({ email, firstName, lastName, professionalRole: role, eventInterests: interests, geographicInterest: region, notificationFrequency: frequency });
    setLoading(false);

    const alreadyExists = cloudErr?.code === '23505';
    if (!cloudErr || alreadyExists) {
      if (alreadyExists) {
        toast({ title: 'Already subscribed', description: 'This email is already on the list.', variant: 'destructive' });
      } else {
        toast({ title: '🎉 Subscribed!', description: 'You\'ll receive curated dental event updates.' });
        setEmail(''); setFirstName(''); setLastName(''); setRole(''); setInterests([]); setJobInterests([]); setRegion('Global Events'); setFrequency('weekly'); setConsent(false); setErrors({});
        onSuccess?.();
      }
    } else {
      toast({ title: 'Subscription failed', description: cloudErr.message, variant: 'destructive' });
    }
    void result;
  };

  const toggleInterest = (interest: string) => {
    setInterests((prev) => prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]);
  };

  const toggleJobInterest = (interest: string) => {
    setJobInterests((prev) => prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]);
  };

  const inputClass = (field: string) =>
    `w-full px-4 py-3 rounded-xl bg-card border text-foreground text-sm placeholder:text-muted-foreground outline-none transition-colors ${errors[field] ? 'border-destructive' : 'border-border focus:border-primary/50'}`;

  if (compact) {
    return (
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" className={`flex-1 px-4 py-3 rounded-full bg-card border border-border text-foreground text-sm placeholder:text-muted-foreground outline-none focus:border-primary/50 transition-colors`} required />
        <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="First name" className={`sm:w-36 px-4 py-3 rounded-full bg-card border border-border text-foreground text-sm placeholder:text-muted-foreground outline-none focus:border-primary/50 transition-colors`} required />
        <select value={role} onChange={(e) => setRole(e.target.value)} className="px-4 py-3 rounded-full bg-card border border-border text-foreground text-sm outline-none focus:border-primary/50 transition-colors">
          <option value="">Your role</option>
          {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <motion.button type="submit" disabled={loading} className="btn-magnetic px-6 py-3 rounded-full text-primary-foreground text-sm font-medium flex items-center gap-2 justify-center shrink-0 disabled:opacity-50" whileTap={{ scale: 0.95 }}>
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Mail className="w-4 h-4" /> Subscribe</>}
        </motion.button>
      </form>
    );
  }

  return (
    <motion.form onSubmit={handleSubmit} className="space-y-5 max-w-lg mx-auto" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} autoComplete="off">
      {/* Email & Name */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <input id="modal-email" name="modal-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address *" className={inputClass('email')} aria-label="Email" autoComplete="off" />
          {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
        </div>
        <div>
          <input id="modal-firstname" name="modal-firstname" type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="First name *" className={inputClass('firstName')} aria-label="First name" autoComplete="off" />
          {errors.firstName && <p className="text-xs text-destructive mt-1">{errors.firstName}</p>}
        </div>
        <div>
          <input id="modal-lastname" name="modal-lastname" type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Last name" className={inputClass('lastName')} aria-label="Last name" autoComplete="off" />
        </div>
      </div>

      {/* Role */}
      <div>
        <select value={role} onChange={(e) => setRole(e.target.value)} className={inputClass('role')} aria-label="Professional role">
          <option value="">Professional role *</option>
          {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        {errors.role && <p className="text-xs text-destructive mt-1">{errors.role}</p>}
      </div>

      {/* Interests */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm text-muted-foreground">Event interests *</p>
          <button type="button" onClick={() => setInterests(interests.length === INTERESTS.length ? [] : [...INTERESTS])} className="text-xs text-primary hover:underline">
            {interests.length === INTERESTS.length ? 'Deselect all' : 'Select all'}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((interest) => (
            <button key={interest} type="button" onClick={() => toggleInterest(interest)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${interests.includes(interest) ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border text-muted-foreground hover:border-primary/50'}`}
            >
              {interests.includes(interest) && <Check className="w-3 h-3 inline mr-1" />}{interest}
            </button>
          ))}
        </div>
        {errors.interests && <p className="text-xs text-destructive mt-1">{errors.interests}</p>}
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm text-muted-foreground">Job interests</p>
          <button type="button" onClick={() => setJobInterests(jobInterests.length === JOB_INTERESTS.length ? [] : [...JOB_INTERESTS])} className="text-xs text-primary hover:underline">
            {jobInterests.length === JOB_INTERESTS.length ? 'Deselect all' : 'Select all'}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {JOB_INTERESTS.map((interest) => (
            <button key={interest} type="button" onClick={() => toggleJobInterest(interest)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${jobInterests.includes(interest) ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border text-muted-foreground hover:border-primary/50'}`}
            >
              {jobInterests.includes(interest) && <Check className="w-3 h-3 inline mr-1" />}{interest}
            </button>
          ))}
        </div>
      </div>

      <select value={region} onChange={(e) => setRegion(e.target.value)} className={inputClass('region')} aria-label="Geographic interest">
        {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
      </select>

      {/* Frequency */}
      <div>
        <p className="text-sm text-muted-foreground mb-2">Notification frequency</p>
        <div className="flex gap-2 flex-wrap">
          {FREQUENCIES.map((f) => (
            <button key={f.value} type="button" onClick={() => setFrequency(f.value)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${frequency === f.value ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border text-muted-foreground hover:border-primary/50'}`}
            >
              {f.label}{f.desc && <span className="ml-1 opacity-70">({f.desc})</span>}
            </button>
          ))}
        </div>
      </div>

      {/* GDPR */}
      <label className="flex items-start gap-3 cursor-pointer">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 accent-primary" />
        <span className="text-xs text-muted-foreground leading-relaxed">
          I agree to receive event notifications and newsletters from EventaDent. I can unsubscribe anytime. *
        </span>
      </label>
      {errors.consent && <p className="text-xs text-destructive">{errors.consent}</p>}

      {/* Submit */}
      <motion.button type="submit" disabled={loading} className="w-full btn-magnetic px-6 py-3.5 rounded-xl text-primary-foreground text-sm font-medium flex items-center gap-2 justify-center disabled:opacity-50" whileTap={{ scale: 0.97 }}>
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Mail className="w-4 h-4" /> Subscribe to EventaDent</>}
      </motion.button>
    </motion.form>
  );
}
