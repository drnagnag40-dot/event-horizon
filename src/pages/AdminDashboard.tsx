import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowLeft, LayoutDashboard, Calendar, TrendingUp, Users, Eye, MousePointerClick, Globe } from 'lucide-react';
import { MOCK_EVENTS, DentalEvent, CATEGORY_COLORS } from '@/data/events';
import AdminEventTable from '@/components/admin/AdminEventTable';
import AdminTrafficCharts from '@/components/admin/AdminTrafficCharts';
import AdminStatsCards from '@/components/admin/AdminStatsCards';

const AdminDashboard = () => {
  const [selectedEvent, setSelectedEvent] = useState<DentalEvent | null>(null);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-heavy border-b border-border/50">
        <div className="max-w-[1600px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm">Back to site</span>
            </Link>
            <div className="w-px h-6 bg-border" />
            <div className="flex items-center gap-2">
              <LayoutDashboard className="w-5 h-5 text-primary" />
              <h1 className="text-lg font-display font-bold text-foreground">Admin Dashboard</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground px-3 py-1.5 rounded-full bg-muted/50 border border-border/50">
              {MOCK_EVENTS.length} events
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-6 py-8 space-y-8">
        {/* Stats Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <AdminStatsCards events={MOCK_EVENTS} />
        </motion.div>

        {/* Traffic Charts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <AdminTrafficCharts />
        </motion.div>

        {/* Events Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <AdminEventTable events={MOCK_EVENTS} onSelectEvent={setSelectedEvent} />
        </motion.div>
      </main>
    </div>
  );
};

export default AdminDashboard;
