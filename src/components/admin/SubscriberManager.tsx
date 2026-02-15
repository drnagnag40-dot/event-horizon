import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Users, Download, Trash2, Search, Mail, ChevronDown, ChevronUp } from 'lucide-react';
import { Subscriber, getSubscribers, removeSubscriber, exportSubscribersCSV } from '@/data/subscribers';
import { toast } from '@/hooks/use-toast';

type SortField = 'subscribedAt' | 'email' | 'firstName' | 'professionalRole';

export default function SubscriberManager() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('subscribedAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    setSubscribers(getSubscribers());
  }, []);

  const filtered = useMemo(() => {
    let list = subscribers;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((s) => s.email.toLowerCase().includes(q) || s.firstName.toLowerCase().includes(q) || s.professionalRole.toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      const av = a[sortField] ?? '';
      const bv = b[sortField] ?? '';
      return sortDir === 'asc' ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
    });
    return list;
  }, [subscribers, search, sortField, sortDir]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) setSortDir((d) => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortDir === 'asc' ? <ChevronUp className="w-3 h-3 inline ml-0.5" /> : <ChevronDown className="w-3 h-3 inline ml-0.5" />;
  };

  const handleDelete = (id: string) => {
    removeSubscriber(id);
    setSubscribers(getSubscribers());
    toast({ title: 'Subscriber removed', variant: 'destructive' });
  };

  const handleExportCSV = () => {
    if (subscribers.length === 0) { toast({ title: 'No subscribers to export', variant: 'destructive' }); return; }
    const csv = exportSubscribersCSV(subscribers);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `eventadent-subscribers-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Exported', description: `${subscribers.length} subscribers exported as CSV (Brevo-ready).` });
  };

  const handleExportJSON = () => {
    if (subscribers.length === 0) { toast({ title: 'No subscribers to export', variant: 'destructive' }); return; }
    const blob = new Blob([JSON.stringify(subscribers, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `eventadent-subscribers-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Exported', description: `${subscribers.length} subscribers exported as JSON.` });
  };

  // Stats
  const roleStats = useMemo(() => {
    const map: Record<string, number> = {};
    subscribers.forEach((s) => { map[s.professionalRole] = (map[s.professionalRole] || 0) + 1; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [subscribers]);

  return (
    <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-border/50">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10">
              <Mail className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-foreground">Newsletter Subscribers</h2>
              <p className="text-xs text-muted-foreground">{subscribers.length} total · Export CSV for Brevo import</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleExportCSV} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border/50 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-colors">
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
            <button onClick={handleExportJSON} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border/50 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-colors">
              <Download className="w-3.5 h-3.5" /> JSON
            </button>
          </div>
        </div>

        {/* Role breakdown mini-stats */}
        {roleStats.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {roleStats.slice(0, 5).map(([role, count]) => (
              <span key={role} className="text-[11px] px-2 py-1 rounded-full bg-muted/50 border border-border/50 text-muted-foreground">
                {role}: {count}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Search */}
      <div className="p-4 border-b border-border/30">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search subscribers..." className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-muted/30 border border-border/50 text-foreground text-sm outline-none focus:border-primary/50 transition-colors" />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/30 text-xs text-muted-foreground">
              <th className="text-left px-4 py-3 font-medium cursor-pointer hover:text-foreground" onClick={() => toggleSort('email')}>Email <SortIcon field="email" /></th>
              <th className="text-left px-4 py-3 font-medium cursor-pointer hover:text-foreground" onClick={() => toggleSort('firstName')}>Name <SortIcon field="firstName" /></th>
              <th className="text-left px-4 py-3 font-medium cursor-pointer hover:text-foreground hidden sm:table-cell" onClick={() => toggleSort('professionalRole')}>Role <SortIcon field="professionalRole" /></th>
              <th className="text-left px-4 py-3 font-medium hidden md:table-cell">Interests</th>
              <th className="text-left px-4 py-3 font-medium hidden lg:table-cell">Region</th>
              <th className="text-left px-4 py-3 font-medium cursor-pointer hover:text-foreground" onClick={() => toggleSort('subscribedAt')}>Date <SortIcon field="subscribedAt" /></th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="text-center py-12 text-muted-foreground">
                {subscribers.length === 0 ? 'No subscribers yet. They\'ll appear here once visitors subscribe.' : 'No results found.'}
              </td></tr>
            )}
            {filtered.map((s) => (
              <motion.tr key={s.id} className="border-b border-border/20 hover:bg-muted/20 transition-colors" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <td className="px-4 py-3 font-medium text-foreground">{s.email}</td>
                <td className="px-4 py-3 text-muted-foreground">{s.firstName} {s.lastName || ''}</td>
                <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                  <span className="px-2 py-0.5 rounded-full text-[11px] bg-muted/50 border border-border/50">{s.professionalRole}</span>
                </td>
                <td className="px-4 py-3 hidden md:table-cell">
                  <div className="flex flex-wrap gap-1">
                    {s.eventInterests.slice(0, 2).map((i) => (
                      <span key={i} className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary">{i.split(' ')[0]}</span>
                    ))}
                    {s.eventInterests.length > 2 && <span className="text-[10px] text-muted-foreground">+{s.eventInterests.length - 2}</span>}
                  </div>
                </td>
                <td className="px-4 py-3 text-muted-foreground text-xs hidden lg:table-cell">{s.geographicInterest}</td>
                <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(s.subscribedAt).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <button onClick={() => handleDelete(s.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors" title="Remove subscriber">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
