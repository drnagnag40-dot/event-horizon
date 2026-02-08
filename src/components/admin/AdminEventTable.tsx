import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, Search, Pencil, Trash2, CheckSquare, X, Filter, ChevronLeft, ChevronRight, Check, GripVertical } from 'lucide-react';
import { DentalEvent, CATEGORY_COLORS, EventCategory } from '@/data/events';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';

interface AdminEventTableProps {
  events: DentalEvent[];
  onSelectEvent: (event: DentalEvent) => void;
  onEditEvent: (event: DentalEvent) => void;
  onDeleteEvent: (event: DentalEvent) => void;
  onBulkDelete: (ids: string[]) => void;
  onUpdateEvent?: (event: DentalEvent) => void;
  onReorder?: (events: DentalEvent[]) => void;
}

type EditingCell = { eventId: string; field: 'title' | 'city' | 'price' | 'category' } | null;

type SortKey = 'title' | 'date' | 'attendees' | 'category' | 'city' | 'price' | 'status';

const ALL_CATEGORIES: EventCategory[] = [
  'Orthodontics', 'Implants', 'Cosmetic', 'Endodontics',
  'Pediatric', 'Surgery', 'Radiology', 'General',
];

type StatusFilter = 'all' | 'open' | 'closed' | 'featured';

const AdminEventTable = ({ events, onSelectEvent, onEditEvent, onDeleteEvent, onBulkDelete, onUpdateEvent, onReorder }: AdminEventTableProps) => {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortAsc, setSortAsc] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [categoryFilter, setCategoryFilter] = useState<EventCategory | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [editingCell, setEditingCell] = useState<EditingCell>(null);
  const [editValue, setEditValue] = useState('');

  const isDefaultOrder = !search && !categoryFilter && statusFilter === 'all';

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor),
  );

  const handleDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id || !onReorder) return;
    const oldIndex = events.findIndex((ev) => ev.id === active.id);
    const newIndex = events.findIndex((ev) => ev.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    onReorder(arrayMove(events, oldIndex, newIndex));
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const filtered = useMemo(() => {
    const now = new Date();
    return events
      .filter((e) => {
        // Text search
        const q = search.toLowerCase();
        if (q && !(
          e.title.toLowerCase().includes(q) ||
          e.city.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          e.country.toLowerCase().includes(q)
        )) return false;

        // Category filter
        if (categoryFilter && e.category !== categoryFilter) return false;

        // Status filter
        if (statusFilter === 'open' && new Date(e.registrationDeadline) < now) return false;
        if (statusFilter === 'closed' && new Date(e.registrationDeadline) >= now) return false;
        if (statusFilter === 'featured' && !e.isFeatured) return false;

        return true;
      })
      .sort((a, b) => {
        let cmp = 0;
        switch (sortKey) {
          case 'title': cmp = a.title.localeCompare(b.title); break;
          case 'date': cmp = new Date(a.date).getTime() - new Date(b.date).getTime(); break;
          case 'attendees': cmp = (a.attendees / a.maxAttendees) - (b.attendees / b.maxAttendees); break;
          case 'category': cmp = a.category.localeCompare(b.category); break;
          case 'city': cmp = `${a.city}, ${a.country}`.localeCompare(`${b.city}, ${b.country}`); break;
          case 'price': cmp = a.price.localeCompare(b.price); break;
          case 'status': {
            const aOpen = new Date(a.registrationDeadline) >= now ? 0 : 1;
            const bOpen = new Date(b.registrationDeadline) >= now ? 0 : 1;
            cmp = aOpen - bOpen;
            break;
          }
        }
        return sortAsc ? cmp : -cmp;
      });
  }, [events, search, sortKey, sortAsc, categoryFilter, statusFilter]);

  // Reset page when filters change
  useMemo(() => { setPage(1); }, [search, categoryFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = useMemo(() => filtered.slice((page - 1) * pageSize, page * pageSize), [filtered, page, pageSize]);

  const allFilteredIds = useMemo(() => paginated.map((e) => e.id), [paginated]);
  const allSelected = paginated.length > 0 && allFilteredIds.every((id) => selected.has(id));
  const someSelected = allFilteredIds.some((id) => selected.has(id));

  const toggleAll = useCallback(() => {
    if (allSelected) {
      setSelected(new Set());
    } else {
      setSelected(new Set(allFilteredIds));
    }
  }, [allSelected, allFilteredIds]);

  const lastClickedRef = useRef<string | null>(null);

  const handleRowSelect = useCallback((id: string, e?: React.MouseEvent) => {
    const shiftKey = e?.shiftKey ?? false;
    const ctrlKey = e?.metaKey || e?.ctrlKey || false;

    if (shiftKey && lastClickedRef.current) {
      // Range selection
      const ids = paginated.map((ev) => ev.id);
      const lastIdx = ids.indexOf(lastClickedRef.current);
      const curIdx = ids.indexOf(id);
      if (lastIdx !== -1 && curIdx !== -1) {
        const start = Math.min(lastIdx, curIdx);
        const end = Math.max(lastIdx, curIdx);
        const rangeIds = ids.slice(start, end + 1);
        setSelected((prev) => {
          const next = new Set(prev);
          rangeIds.forEach((rid) => next.add(rid));
          return next;
        });
        return;
      }
    }

    if (ctrlKey) {
      // Toggle single
      setSelected((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    } else {
      // Simple toggle (checkbox click without modifier)
      setSelected((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    }

    lastClickedRef.current = id;
  }, [paginated]);

  const clearSelection = () => setSelected(new Set());

  const handleBulkDelete = () => {
    onBulkDelete([...selected]);
    setSelected(new Set());
  };

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return <ChevronDown className="w-3 h-3 opacity-30" />;
    return sortAsc
      ? <ChevronUp className="w-3 h-3 text-primary" />
      : <ChevronDown className="w-3 h-3 text-primary" />;
  };

  const capacityPercent = (e: DentalEvent) => Math.round((e.attendees / e.maxAttendees) * 100);

  const startEditing = (eventId: string, field: NonNullable<EditingCell>['field'], currentValue: string) => {
    setEditingCell({ eventId, field });
    setEditValue(currentValue);
  };

  const commitEdit = () => {
    if (!editingCell || !onUpdateEvent) { setEditingCell(null); return; }
    const event = events.find((e) => e.id === editingCell.eventId);
    if (!event) { setEditingCell(null); return; }
    const trimmed = editValue.trim();
    if (!trimmed) { setEditingCell(null); return; }
    const updated = { ...event };
    switch (editingCell.field) {
      case 'title': updated.title = trimmed; break;
      case 'city': updated.city = trimmed; break;
      case 'price': updated.price = trimmed; break;
      case 'category': updated.category = trimmed as EventCategory; break;
    }
    onUpdateEvent(updated);
    setEditingCell(null);
  };

  const cancelEdit = () => setEditingCell(null);

  const InlineInput = ({ eventId, field, value }: { eventId: string; field: NonNullable<EditingCell>['field']; value: string }) => {
    const inputRef = useRef<HTMLInputElement | HTMLSelectElement>(null);
    const isEditing = editingCell?.eventId === eventId && editingCell?.field === field;

    useEffect(() => {
      if (isEditing && inputRef.current) inputRef.current.focus();
    }, [isEditing]);

    if (!isEditing) {
      return (
        <span
          className="cursor-text rounded px-1 -mx-1 hover:bg-muted/50 transition-colors"
          onDoubleClick={(e) => { e.stopPropagation(); startEditing(eventId, field, value); }}
          title="Double-click to edit"
        >
          {field === 'category' ? (
            <Badge variant="outline" className="text-[10px] border-border/50" style={{ color: CATEGORY_COLORS[value as EventCategory] }}>
              {value}
            </Badge>
          ) : value}
        </span>
      );
    }

    if (field === 'category') {
      return (
        <select
          ref={inputRef as React.RefObject<HTMLSelectElement>}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={commitEdit}
          onKeyDown={(e) => { if (e.key === 'Escape') cancelEdit(); if (e.key === 'Enter') commitEdit(); }}
          onClick={(e) => e.stopPropagation()}
          className="bg-background border border-primary/40 rounded px-1.5 py-0.5 text-[10px] font-medium focus:outline-none focus:ring-1 focus:ring-primary"
        >
          {ALL_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
        </select>
      );
    }

    return (
      <input
        ref={inputRef as React.RefObject<HTMLInputElement>}
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={commitEdit}
        onKeyDown={(e) => { if (e.key === 'Escape') cancelEdit(); if (e.key === 'Enter') commitEdit(); }}
        onClick={(e) => e.stopPropagation()}
        className="bg-background border border-primary/40 rounded px-1.5 py-0.5 text-sm w-full focus:outline-none focus:ring-1 focus:ring-primary"
      />
    );
  };

  const SortableRow = ({ event, isSelected, isDragEnabled, onSelect, onToggle, onEdit, onDelete, capacityPercent: cap, deadlinePassed, renderInlineInput }: {
    event: DentalEvent;
    isSelected: boolean;
    isDragEnabled: boolean;
    onSelect: () => void;
    onToggle: (e?: React.MouseEvent) => void;
    onEdit: () => void;
    onDelete: () => void;
    capacityPercent: number;
    deadlinePassed: boolean;
    renderInlineInput: (field: NonNullable<EditingCell>['field'], value: string) => React.ReactNode;
  }) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: event.id, disabled: !isDragEnabled });
    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
      opacity: isDragging ? 0.5 : 1,
      position: 'relative' as const,
      zIndex: isDragging ? 10 : undefined,
    };

    return (
      <TableRow
        ref={setNodeRef}
        style={style}
        className={`cursor-pointer border-border/30 group transition-colors ${
          isSelected ? 'bg-primary/5 hover:bg-primary/10' : 'hover:bg-muted/30'
        } ${isDragging ? 'shadow-lg' : ''}`}
        onClick={(e) => { if (e.shiftKey || e.ctrlKey || e.metaKey) { e.preventDefault(); onToggle(e); } else { onSelect(); } }}
      >
        {isDragEnabled && (
          <TableCell className="w-8">
            <button
              {...attributes}
              {...listeners}
              onClick={(e) => e.stopPropagation()}
              className="p-1 cursor-grab active:cursor-grabbing text-muted-foreground/40 hover:text-muted-foreground transition-colors"
            >
              <GripVertical className="w-4 h-4" />
            </button>
          </TableCell>
        )}
        <TableCell>
          <Checkbox
            checked={isSelected}
            onCheckedChange={() => onToggle()}
            onClick={(e) => { e.stopPropagation(); onToggle(e as unknown as React.MouseEvent); }}
            className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
          />
        </TableCell>
        <TableCell className="font-medium text-sm max-w-[240px]">
          <div className="flex items-center gap-2">
            {event.isFeatured && (
              <span className="w-1.5 h-1.5 rounded-full bg-glow-gold animate-glow-pulse flex-shrink-0" />
            )}
            {renderInlineInput('title', event.title)}
          </div>
        </TableCell>
        <TableCell>{renderInlineInput('category', event.category)}</TableCell>
        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
          {format(new Date(event.date), 'MMM d, yyyy')}
          {event.endDate && ` – ${format(new Date(event.endDate), 'MMM d')}`}
        </TableCell>
        <TableCell className="text-xs text-muted-foreground">
          {renderInlineInput('city', event.city)}
        </TableCell>
        <TableCell>
          <div className="flex items-center gap-2">
            <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${cap}%`,
                  backgroundColor: cap > 80 ? 'hsl(0, 70%, 55%)' : cap > 50 ? 'hsl(40, 90%, 60%)' : 'hsl(160, 70%, 50%)',
                }}
              />
            </div>
            <span className="text-[10px] text-muted-foreground w-8">{cap}%</span>
          </div>
        </TableCell>
        <TableCell className="text-xs font-medium text-foreground">
          {renderInlineInput('price', event.price)}
        </TableCell>
        <TableCell>
          <span className={`text-[10px] px-2 py-0.5 rounded-full ${deadlinePassed ? 'bg-destructive/10 text-destructive' : 'bg-glow-cyan/10 text-glow-cyan'}`}>
            {deadlinePassed ? 'Closed' : 'Open'}
          </span>
        </TableCell>
        <TableCell className="text-right">
          <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={(e) => { e.stopPropagation(); onEdit(); }} className="p-1.5 rounded-lg hover:bg-primary/10 transition-colors" title="Edit event">
              <Pencil className="w-3.5 h-3.5 text-primary" />
            </button>
            <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors" title="Delete event">
              <Trash2 className="w-3.5 h-3.5 text-destructive" />
            </button>
          </div>
        </TableCell>
      </TableRow>
    );
  };

  const activeFilterCount = (categoryFilter ? 1 : 0) + (statusFilter !== 'all' ? 1 : 0);

  const clearFilters = () => {
    setCategoryFilter(null);
    setStatusFilter('all');
    setSearch('');
  };

  return (
    <div className="space-y-4">
      {/* Search & filter bar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <h2 className="text-lg font-display font-bold text-foreground shrink-0">Events</h2>
        <div className="flex items-center gap-2 flex-1 justify-end">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search events..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 text-sm bg-muted/30 border-border/50"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-medium transition-colors shrink-0 ${
              showFilters || activeFilterCount > 0
                ? 'border-primary/40 bg-primary/10 text-primary'
                : 'border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted/30'
            }`}
          >
            <Filter className="w-4 h-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="ml-0.5 w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center font-bold">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Filter panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            className="rounded-xl border border-border/50 bg-card p-4 space-y-4"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">Filter by</span>
              {activeFilterCount > 0 && (
                <button onClick={clearFilters} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors">
                  <X className="w-3 h-3" /> Clear all
                </button>
              )}
            </div>

            {/* Category chips */}
            <div>
              <span className="text-xs text-muted-foreground mb-2 block">Category</span>
              <div className="flex flex-wrap gap-1.5">
                {ALL_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(categoryFilter === cat ? null : cat)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                      categoryFilter === cat
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted/40 text-muted-foreground hover:text-foreground hover:bg-muted/60 border border-border/40'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Status chips */}
            <div>
              <span className="text-xs text-muted-foreground mb-2 block">Status</span>
              <div className="flex flex-wrap gap-1.5">
                {([
                  ['all', 'All'],
                  ['open', 'Open'],
                  ['closed', 'Closed'],
                  ['featured', 'Featured'],
                ] as [StatusFilter, string][]).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setStatusFilter(key)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                      statusFilter === key
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted/40 text-muted-foreground hover:text-foreground hover:bg-muted/60 border border-border/40'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Result count */}
            <div className="text-xs text-muted-foreground pt-1 border-t border-border/30">
              Showing {filtered.length} of {events.length} events
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bulk action bar */}
      <AnimatePresence>
        {selected.size > 0 && (
          <motion.div
            className="flex items-center justify-between px-4 py-3 rounded-xl border border-primary/20 bg-primary/5"
            initial={{ opacity: 0, y: -10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center gap-3">
              <CheckSquare className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-foreground">
                {selected.size} event{selected.size !== 1 ? 's' : ''} selected
              </span>
              <button
                onClick={clearSelection}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
              >
                <X className="w-3 h-3" /> Clear
              </button>
            </div>
            <motion.button
              onClick={handleBulkDelete}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-destructive text-destructive-foreground text-sm font-medium"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete {selected.size}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
        modifiers={[restrictToVerticalAxis]}
      >
        <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-border/50">
                {isDefaultOrder && (
                  <TableHead className="w-8 text-xs font-medium text-muted-foreground" />
                )}
                <TableHead className="w-10">
                  <Checkbox
                    checked={allSelected ? true : someSelected ? 'indeterminate' : false}
                    onCheckedChange={toggleAll}
                    className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                  />
                </TableHead>
                {([
                  ['title', 'Event'],
                  ['category', 'Category'],
                  ['date', 'Date'],
                  ['city', 'Location'],
                  ['attendees', 'Capacity'],
                  ['price', 'Price'],
                  ['status', 'Status'],
                ] as [SortKey, string][]).map(([key, label]) => (
                  <TableHead
                    key={key}
                    className="cursor-pointer select-none text-xs font-medium hover:text-foreground transition-colors"
                    onClick={() => handleSort(key)}
                  >
                    <span className="flex items-center gap-1">
                      {label} <SortIcon col={key} />
                    </span>
                  </TableHead>
                ))}
                <TableHead className="text-xs font-medium text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <SortableContext items={paginated.map((e) => e.id)} strategy={verticalListSortingStrategy}>
              <TableBody>
                {paginated.map((event) => (
                  <SortableRow
                    key={event.id}
                    event={event}
                    isSelected={selected.has(event.id)}
                    isDragEnabled={isDefaultOrder}
                    onSelect={() => onSelectEvent(event)}
                    onToggle={(e) => handleRowSelect(event.id, e)}
                    onEdit={() => onEditEvent(event)}
                    onDelete={() => onDeleteEvent(event)}
                    capacityPercent={capacityPercent(event)}
                    deadlinePassed={new Date(event.registrationDeadline) < new Date()}
                    renderInlineInput={(field, value) => (
                      <InlineInput eventId={event.id} field={field} value={value} />
                    )}
                  />
                ))}
              </TableBody>
            </SortableContext>
          </Table>
        </div>
      </DndContext>

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Rows per page</span>
          <select
            value={pageSize}
            onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
            className="bg-muted/30 border border-border/50 rounded-md px-2 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          >
            {[5, 10, 20, 50].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          <span className="ml-2">
            {Math.min((page - 1) * pageSize + 1, filtered.length)}–{Math.min(page * pageSize, filtered.length)} of {filtered.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage(1)}
            disabled={page === 1}
            className="px-2 py-1 rounded-md text-xs text-muted-foreground hover:text-foreground hover:bg-muted/30 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            First
          </button>
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/30 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
            .reduce<(number | 'ellipsis')[]>((acc, p, i, arr) => {
              if (i > 0 && p - (arr[i - 1] as number) > 1) acc.push('ellipsis');
              acc.push(p);
              return acc;
            }, [])
            .map((p, i) =>
              p === 'ellipsis' ? (
                <span key={`e${i}`} className="px-1 text-xs text-muted-foreground">…</span>
              ) : (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-md text-xs font-medium transition-colors ${
                    page === p
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/30'
                  }`}
                >
                  {p}
                </button>
              )
            )}
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/30 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => setPage(totalPages)}
            disabled={page === totalPages}
            className="px-2 py-1 rounded-md text-xs text-muted-foreground hover:text-foreground hover:bg-muted/30 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            Last
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminEventTable;
