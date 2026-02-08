import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { DentalEvent, CATEGORY_COLORS } from '@/data/events';

interface DeleteConfirmDialogProps {
  event: DentalEvent | null;
  onConfirm: () => void;
  onCancel: () => void;
}

const DeleteConfirmDialog = ({ event, onConfirm, onCancel }: DeleteConfirmDialogProps) => {
  if (!event) return null;

  const color = CATEGORY_COLORS[event.category];

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[60] flex items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="absolute inset-0 bg-background/80 backdrop-blur-xl"
          onClick={onCancel}
        />
        <motion.div
          className="relative z-10 w-full max-w-md mx-4 bg-card border border-border/50 rounded-2xl overflow-hidden"
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          <div className="p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6 text-destructive" />
            </div>
            <h3 className="font-display text-lg font-bold text-foreground mb-2">Delete Event?</h3>
            <p className="text-sm text-muted-foreground mb-1">
              Are you sure you want to delete
            </p>
            <p className="text-sm font-semibold text-foreground mb-4">
              "{event.title}"
            </p>
            <p className="text-xs text-muted-foreground">
              This action cannot be undone.
            </p>
          </div>

          <div className="flex items-center gap-3 px-6 py-4 border-t border-border/50 bg-muted/20">
            <button
              onClick={onCancel}
              className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
            >
              Cancel
            </button>
            <motion.button
              onClick={onConfirm}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-destructive text-destructive-foreground"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default DeleteConfirmDialog;
