import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowLeft, LayoutDashboard, Plus, Download, Upload, LogOut } from 'lucide-react';
import AdminLoginGate, { logoutAdmin } from '@/components/admin/AdminLoginGate';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MOCK_EVENTS, DentalEvent } from '@/data/events';
import { SponsoredAd, DEFAULT_ADS } from '@/data/sponsoredAds';
import AdminEventTable from '@/components/admin/AdminEventTable';
import AdminTrafficCharts from '@/components/admin/AdminTrafficCharts';
import AdminStatsCards from '@/components/admin/AdminStatsCards';
import EventFormModal from '@/components/admin/AddEventModal';
import DeleteConfirmDialog from '@/components/admin/DeleteConfirmDialog';
import ImportEventsModal from '@/components/admin/ImportEventsModal';
import SponsoredContentManager from '@/components/admin/SponsoredContentManager';
import BlogManager from '@/components/admin/BlogManager';
import SubscriberManager from '@/components/admin/SubscriberManager';
import PartnersManager from '@/components/admin/PartnersManager';
import TrackingPixelsManager from '@/components/admin/TrackingPixelsManager';
import PerformanceWidget from '@/components/admin/PerformanceWidget';
import SpeakersManager from '@/components/admin/SpeakersManager';
import { BlogArticle, MOCK_ARTICLES } from '@/data/blogArticles';
import { Partner, DEFAULT_PARTNERS } from '@/data/partners';
import { SpeakerProfile, SPEAKER_PROFILES } from '@/data/speakers';
import { JobListing, MOCK_JOBS } from '@/data/jobs';
import JobsManager from '@/components/admin/JobsManager';
import AutomationManager from '@/components/admin/AutomationManager';
import AutomationInsights from '@/components/admin/AutomationInsights';
import AutomationControlCenter from '@/components/admin/AutomationControlCenter';
import { toast } from '@/hooks/use-toast';

const AdminDashboard = () => {
  const [events, setEvents] = useState<DentalEvent[]>(() => {
    try {
      const stored = localStorage.getItem('admin-events');
      if (stored) return JSON.parse(stored);
    } catch {}
    return MOCK_EVENTS;
  });
  const [selectedEvent, setSelectedEvent] = useState<DentalEvent | null>(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<DentalEvent | null>(null);
  const [deletingEvent, setDeletingEvent] = useState<DentalEvent | null>(null);
  const [showImportModal, setShowImportModal] = useState(false);

  const [ads, setAds] = useState<SponsoredAd[]>(() => {
    try {
      const stored = localStorage.getItem('admin-ads');
      if (stored) return JSON.parse(stored);
    } catch {}
    return DEFAULT_ADS;
  });

  const [blogArticles, setBlogArticles] = useState<BlogArticle[]>(() => {
    try {
      const stored = localStorage.getItem('admin-articles');
      if (stored) return JSON.parse(stored);
    } catch {}
    return MOCK_ARTICLES;
  });

  const [partners, setPartners] = useState<Partner[]>(() => {
    try {
      const stored = localStorage.getItem('admin-partners');
      if (stored) return JSON.parse(stored);
    } catch {}
    return DEFAULT_PARTNERS;
  });

  const [speakerProfiles, setSpeakerProfiles] = useState<SpeakerProfile[]>(() => {
    try {
      const stored = localStorage.getItem('admin-speakers');
      if (stored) return JSON.parse(stored);
    } catch {}
    return SPEAKER_PROFILES;
  });

  const [jobs, setJobs] = useState<JobListing[]>(() => {
    try {
      const stored = localStorage.getItem('admin-jobs');
      if (stored) return JSON.parse(stored);
    } catch {}
    return MOCK_JOBS;
  });

  useEffect(() => {
    localStorage.setItem('admin-events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem('admin-ads', JSON.stringify(ads));
  }, [ads]);

  useEffect(() => {
    localStorage.setItem('admin-articles', JSON.stringify(blogArticles));
  }, [blogArticles]);

  useEffect(() => {
    localStorage.setItem('admin-partners', JSON.stringify(partners));
  }, [partners]);

  useEffect(() => {
    localStorage.setItem('admin-speakers', JSON.stringify(speakerProfiles));
  }, [speakerProfiles]);

  useEffect(() => {
    localStorage.setItem('admin-jobs', JSON.stringify(jobs));
  }, [jobs]);

  const handleAddEvent = () => {
    setEditingEvent(null);
    setShowFormModal(true);
  };

  const handleEditEvent = (event: DentalEvent) => {
    setEditingEvent(event);
    setShowFormModal(true);
  };

  const handleSaveEvent = (event: DentalEvent) => {
    if (editingEvent) {
      // Update existing
      setEvents((prev) => prev.map((e) => (e.id === event.id ? event : e)));
      toast({ title: 'Event updated', description: `"${event.title}" has been updated.` });
    } else {
      // Add new
      setEvents((prev) => [event, ...prev]);
      toast({ title: 'Event added', description: `"${event.title}" has been created.` });
    }
  };

  const handleDeleteEvent = () => {
    if (!deletingEvent) return;
    setEvents((prev) => prev.filter((e) => e.id !== deletingEvent.id));
    toast({ title: 'Event deleted', description: `"${deletingEvent.title}" has been removed.`, variant: 'destructive' });
    setDeletingEvent(null);
  };

  const handleBulkDelete = (ids: string[]) => {
    setEvents((prev) => prev.filter((e) => !ids.includes(e.id)));
    toast({ title: 'Events deleted', description: `${ids.length} event${ids.length !== 1 ? 's' : ''} removed.`, variant: 'destructive' });
  };

  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportAsJSON = () => {
    const data = events.map(({ image, ...rest }) => rest);
    downloadFile(JSON.stringify(data, null, 2), 'dental-events.json', 'application/json');
    toast({ title: 'Exported', description: `${events.length} events exported as JSON.` });
  };

  const exportAsCSV = () => {
    const headers = ['ID', 'Title', 'Description', 'Category', 'Date', 'End Date', 'City', 'Country', 'Location', 'Lat', 'Lng', 'Price', 'Attendees', 'Max Attendees', 'Featured', 'Registration Deadline', 'Registration URL', 'Card Type', 'Tags', 'Speakers', 'Gallery'];
    const escape = (v: string) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = events.map((e) => [
      escape(e.id), escape(e.title), escape(e.description), escape(e.category),
      e.date, e.endDate || '', escape(e.city), escape(e.country), escape(e.location),
      e.lat, e.lng, escape(e.price), e.attendees, e.maxAttendees,
      e.isFeatured ? 'Yes' : 'No', e.registrationDeadline, escape(e.registrationUrl || ''),
      escape(e.cardType), escape(e.tags.join('; ')),
      escape(e.speakers.map((s) => `${s.name} (${s.title})`).join('; ')),
      escape((e.gallery || []).join('; ')),
    ].join(','));
    downloadFile([headers.join(','), ...rows].join('\n'), 'dental-events.csv', 'text/csv');
    toast({ title: 'Exported', description: `${events.length} events exported as CSV.` });
  };

  const handleImport = (imported: DentalEvent[]) => {
    setEvents((prev) => [...imported, ...prev]);
    toast({ title: 'Imported', description: `${imported.length} event${imported.length !== 1 ? 's' : ''} added.` });
  };

  const handleCloseForm = () => {
    setShowFormModal(false);
    setEditingEvent(null);
  };

  const handleLogout = async () => {
    await logoutAdmin();
    window.location.href = '/auth';
  };

  return (
    <AdminLoginGate>
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-heavy border-b border-border/50">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 sm:py-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <Link
              to="/"
              className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm hidden sm:inline">Back to site</span>
            </Link>
            <div className="w-px h-5 bg-border shrink-0" />
            <div className="flex items-center gap-2 min-w-0">
              <LayoutDashboard className="w-5 h-5 text-primary shrink-0" />
              <h1 className="text-base sm:text-lg font-display font-bold text-foreground truncate">Admin Dashboard</h1>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <span className="text-xs text-muted-foreground px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full bg-muted/50 border border-border/50">
              {events.length} events
            </span>
            <button
              onClick={() => setShowImportModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full border border-border/50 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span className="hidden xs:inline">Import</span>
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full border border-border/50 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-colors">
                  <Download className="w-4 h-4" />
                  <span className="hidden xs:inline">Export</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-popover z-50">
                <DropdownMenuItem onClick={exportAsCSV} className="cursor-pointer">
                  Export as CSV
                </DropdownMenuItem>
                <DropdownMenuItem onClick={exportAsJSON} className="cursor-pointer">
                  Export as JSON
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <motion.button
              onClick={handleAddEvent}
              className="flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <Plus className="w-4 h-4" />
              <span className="hidden xs:inline">Add Event</span>
            </motion.button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full border border-destructive/30 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden xs:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-6 py-8 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <AdminStatsCards events={events} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <AdminTrafficCharts />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <AutomationInsights />
          <AutomationControlCenter />
          <AutomationManager />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.22 }}
        >
          <AdminEventTable
            events={events}
            onSelectEvent={setSelectedEvent}
            onEditEvent={handleEditEvent}
            onDeleteEvent={setDeletingEvent}
            onBulkDelete={handleBulkDelete}
            onUpdateEvent={(updated) => setEvents((prev) => prev.map((e) => e.id === updated.id ? updated : e))}
            onReorder={setEvents}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <SpeakersManager speakers={speakerProfiles} onUpdate={setSpeakerProfiles} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.32 }}
        >
          <JobsManager jobs={jobs} onUpdate={setJobs} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
        >
          <SponsoredContentManager ads={ads} onUpdate={setAds} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <BlogManager articles={blogArticles} onUpdate={setBlogArticles} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <SubscriberManager />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <PartnersManager partners={partners} onUpdate={setPartners} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
        >
          <PerformanceWidget />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.8 }}
        >
          <TrackingPixelsManager />
        </motion.div>
      </main>

      {/* Add / Edit Event Modal */}
      <EventFormModal
        key={editingEvent?.id ?? 'new'}
        isOpen={showFormModal}
        onClose={handleCloseForm}
        onSave={handleSaveEvent}
        editEvent={editingEvent}
      />

      {/* Delete Confirmation */}
      {deletingEvent && (
        <DeleteConfirmDialog
          event={deletingEvent}
          onConfirm={handleDeleteEvent}
          onCancel={() => setDeletingEvent(null)}
        />
      )}

      <ImportEventsModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImport={handleImport}
        existingEventIds={events.map((e) => e.id)}
      />
    </div>
    </AdminLoginGate>
  );
};

export default AdminDashboard;
