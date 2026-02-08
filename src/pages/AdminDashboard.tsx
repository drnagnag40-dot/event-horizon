import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowLeft, LayoutDashboard, Plus } from 'lucide-react';
import { MOCK_EVENTS, DentalEvent } from '@/data/events';
import AdminEventTable from '@/components/admin/AdminEventTable';
import AdminTrafficCharts from '@/components/admin/AdminTrafficCharts';
import AdminStatsCards from '@/components/admin/AdminStatsCards';
import EventFormModal from '@/components/admin/AddEventModal';
import DeleteConfirmDialog from '@/components/admin/DeleteConfirmDialog';
import { toast } from '@/hooks/use-toast';

const AdminDashboard = () => {
  const [events, setEvents] = useState<DentalEvent[]>(MOCK_EVENTS);
  const [selectedEvent, setSelectedEvent] = useState<DentalEvent | null>(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<DentalEvent | null>(null);
  const [deletingEvent, setDeletingEvent] = useState<DentalEvent | null>(null);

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

  const handleCloseForm = () => {
    setShowFormModal(false);
    setEditingEvent(null);
  };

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
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground px-3 py-1.5 rounded-full bg-muted/50 border border-border/50">
              {events.length} events
            </span>
            <motion.button
              onClick={handleAddEvent}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <Plus className="w-4 h-4" />
              Add Event
            </motion.button>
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
          <AdminEventTable
            events={events}
            onSelectEvent={setSelectedEvent}
            onEditEvent={handleEditEvent}
            onDeleteEvent={setDeletingEvent}
            onBulkDelete={handleBulkDelete}
          />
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
    </div>
  );
};

export default AdminDashboard;
