import { Calendar, Users, Globe, TrendingUp, Eye, MousePointerClick, Mail } from 'lucide-react';
import { DentalEvent } from '@/data/events';
import { getSubscribers } from '@/data/subscribers';

interface AdminStatsCardsProps {
  events: DentalEvent[];
}

const AdminStatsCards = ({ events }: AdminStatsCardsProps) => {
  const totalAttendees = events.reduce((sum, e) => sum + e.attendees, 0);
  const totalCapacity = events.reduce((sum, e) => sum + e.maxAttendees, 0);
  const uniqueCountries = new Set(events.map((e) => e.country)).size;
  const featuredCount = events.filter((e) => e.isFeatured).length;
  const subscriberCount = getSubscribers().length;

  const stats = [
    {
      label: 'Total Events',
      value: events.length,
      icon: Calendar,
      change: '+2 this month',
      color: 'text-primary',
      bg: 'bg-primary/10',
    },
    {
      label: 'Total Attendees',
      value: totalAttendees.toLocaleString(),
      icon: Users,
      change: `${Math.round((totalAttendees / totalCapacity) * 100)}% capacity`,
      color: 'text-glow-cyan',
      bg: 'bg-glow-cyan/10',
    },
    {
      label: 'Countries',
      value: uniqueCountries,
      icon: Globe,
      change: `${featuredCount} featured`,
      color: 'text-glow-gold',
      bg: 'bg-glow-gold/10',
    },
    {
      label: 'Page Views',
      value: '24.8K',
      icon: Eye,
      change: '+12% vs last month',
      color: 'text-glow-accent',
      bg: 'bg-glow-accent/10',
    },
    {
      label: 'Click Rate',
      value: '4.2%',
      icon: MousePointerClick,
      change: '+0.8% vs last month',
      color: 'text-secondary',
      bg: 'bg-secondary/10',
    },
    {
      label: 'Registrations',
      value: '1,847',
      icon: TrendingUp,
      change: '+23% vs last month',
      color: 'text-glow-primary',
      bg: 'bg-glow-primary/10',
    },
    {
      label: 'Subscribers',
      value: subscriberCount,
      icon: Mail,
      change: 'Newsletter signups',
      color: 'text-primary',
      bg: 'bg-primary/10',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-xl border border-border/50 bg-card p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground font-medium">{stat.label}</span>
            <div className={`p-1.5 rounded-lg ${stat.bg}`}>
              <stat.icon className={`w-3.5 h-3.5 ${stat.color}`} />
            </div>
          </div>
          <p className="text-2xl font-display font-bold text-foreground">{stat.value}</p>
          <p className="text-[11px] text-muted-foreground">{stat.change}</p>
        </div>
      ))}
    </div>
  );
};

export default AdminStatsCards;
