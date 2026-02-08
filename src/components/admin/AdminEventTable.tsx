import { useState } from 'react';
import { format } from 'date-fns';
import { ChevronDown, ChevronUp, Search, Pencil, Trash2 } from 'lucide-react';
import { DentalEvent, CATEGORY_COLORS, EventCategory } from '@/data/events';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

interface AdminEventTableProps {
  events: DentalEvent[];
  onSelectEvent: (event: DentalEvent) => void;
  onEditEvent: (event: DentalEvent) => void;
  onDeleteEvent: (event: DentalEvent) => void;
}

type SortKey = 'title' | 'date' | 'attendees' | 'category' | 'city';

const AdminEventTable = ({ events, onSelectEvent, onEditEvent, onDeleteEvent }: AdminEventTableProps) => {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortAsc, setSortAsc] = useState(true);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const filtered = events
    .filter((e) =>
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.city.toLowerCase().includes(search.toLowerCase()) ||
      e.category.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case 'title': cmp = a.title.localeCompare(b.title); break;
        case 'date': cmp = new Date(a.date).getTime() - new Date(b.date).getTime(); break;
        case 'attendees': cmp = a.attendees - b.attendees; break;
        case 'category': cmp = a.category.localeCompare(b.category); break;
        case 'city': cmp = a.city.localeCompare(b.city); break;
      }
      return sortAsc ? cmp : -cmp;
    });

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return <ChevronDown className="w-3 h-3 opacity-30" />;
    return sortAsc
      ? <ChevronUp className="w-3 h-3 text-primary" />
      : <ChevronDown className="w-3 h-3 text-primary" />;
  };

  const capacityPercent = (e: DentalEvent) => Math.round((e.attendees / e.maxAttendees) * 100);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-display font-bold text-foreground">Events</h2>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-sm bg-muted/30 border-border/50"
          />
        </div>
      </div>

      <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border/50">
              {([
                ['title', 'Event'],
                ['category', 'Category'],
                ['date', 'Date'],
                ['city', 'Location'],
                ['attendees', 'Capacity'],
              ] as [SortKey, string][]).map(([key, label]) => (
                <TableHead
                  key={key}
                  className="cursor-pointer select-none text-xs font-medium"
                  onClick={() => handleSort(key)}
                >
                  <span className="flex items-center gap-1">
                    {label} <SortIcon col={key} />
                  </span>
                </TableHead>
              ))}
              <TableHead className="text-xs font-medium">Price</TableHead>
              <TableHead className="text-xs font-medium">Status</TableHead>
              <TableHead className="text-xs font-medium text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((event) => {
              const cap = capacityPercent(event);
              const deadlinePassed = new Date(event.registrationDeadline) < new Date();
              return (
                <TableRow
                  key={event.id}
                  className="cursor-pointer border-border/30 hover:bg-muted/30 group"
                  onClick={() => onSelectEvent(event)}
                >
                  <TableCell className="font-medium text-sm max-w-[240px]">
                    <div className="flex items-center gap-2">
                      {event.isFeatured && (
                        <span className="w-1.5 h-1.5 rounded-full bg-glow-gold animate-glow-pulse flex-shrink-0" />
                      )}
                      <span className="truncate">{event.title}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className="text-[10px] border-border/50"
                      style={{ color: CATEGORY_COLORS[event.category as EventCategory] }}
                    >
                      {event.category}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                    {format(new Date(event.date), 'MMM d, yyyy')}
                    {event.endDate && ` – ${format(new Date(event.endDate), 'MMM d')}`}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {event.city}, {event.country}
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
                  <TableCell className="text-xs font-medium text-foreground">{event.price}</TableCell>
                  <TableCell>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full ${
                        deadlinePassed
                          ? 'bg-destructive/10 text-destructive'
                          : 'bg-glow-cyan/10 text-glow-cyan'
                      }`}
                    >
                      {deadlinePassed ? 'Closed' : 'Open'}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => { e.stopPropagation(); onEditEvent(event); }}
                        className="p-1.5 rounded-lg hover:bg-primary/10 transition-colors"
                        title="Edit event"
                      >
                        <Pencil className="w-3.5 h-3.5 text-primary" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); onDeleteEvent(event); }}
                        className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors"
                        title="Delete event"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-destructive" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default AdminEventTable;
