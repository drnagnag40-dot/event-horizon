import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, MapPin, Calendar, Users, DollarSign, Tag, User, Globe, Star, Pencil, ImageIcon, Clock, Trash2, Copy, GripVertical, LayoutTemplate, ChevronDown, Save, Bookmark } from 'lucide-react';
import { DentalEvent, EventCategory, CATEGORY_COLORS, Speaker, AgendaItem, DayAgenda } from '@/data/events';
import { getStoredSpeakers, SpeakerProfile } from '@/data/speakers';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { SingleImageUpload, GalleryUpload } from './ImageUpload';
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
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { restrictToVerticalAxis, restrictToParentElement } from '@dnd-kit/modifiers';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const ALL_CATEGORIES: EventCategory[] = [
  'Orthodontics', 'Implants', 'Cosmetic', 'Endodontics',
  'Pediatric', 'Surgery', 'Radiology', 'General',
];

const CARD_TYPES: Array<'holographic' | 'liquid' | 'portal'> = ['holographic', 'liquid', 'portal'];

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (event: DentalEvent) => void;
  editEvent?: DentalEvent | null;
}

const AGENDA_ITEM_TYPES: Array<AgendaItem['type']> = ['keynote', 'talk', 'workshop', 'break'];
const TYPE_LABELS: Record<AgendaItem['type'], string> = {
  keynote: '⭐ Keynote',
  talk: '🎤 Talk',
  workshop: '🔬 Workshop',
  break: '☕ Break',
};

/* ─── Sortable Agenda Item ─── */
function SortableAgendaItem({ item, dayIdx, itemIdx, onUpdate, onRemove }: {
  item: AgendaItem;
  dayIdx: number;
  itemIdx: number;
  onUpdate: (dayIndex: number, itemIndex: number, patch: Partial<AgendaItem>) => void;
  onRemove: (dayIndex: number, itemIndex: number) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-start gap-2 p-2 rounded-lg bg-muted/15 border border-border/30 ${isDragging ? 'shadow-lg ring-1 ring-primary/30' : ''}`}
    >
      <button
        type="button"
        className="p-1 rounded hover:bg-muted/50 transition-colors mt-1 shrink-0 cursor-grab active:cursor-grabbing touch-none"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="w-3.5 h-3.5 text-muted-foreground/60" />
      </button>
      <div className="flex flex-col gap-1.5 flex-1 min-w-0">
        <div className="flex gap-2">
          <input
            type="time"
            value={item.time}
            onChange={(e) => onUpdate(dayIdx, itemIdx, { time: e.target.value })}
            className="w-[90px] bg-muted/30 border border-border/50 rounded px-2 py-1 text-xs text-foreground"
          />
          <select
            value={item.type}
            onChange={(e) => onUpdate(dayIdx, itemIdx, { type: e.target.value as AgendaItem['type'] })}
            className="bg-muted/30 border border-border/50 rounded px-2 py-1 text-xs text-foreground"
          >
            {AGENDA_ITEM_TYPES.map((t) => (
              <option key={t} value={t}>{TYPE_LABELS[t]}</option>
            ))}
          </select>
        </div>
        <input
          value={item.title}
          onChange={(e) => onUpdate(dayIdx, itemIdx, { title: e.target.value })}
          placeholder="Session title..."
          className="w-full bg-transparent text-xs font-medium text-foreground outline-none placeholder:text-muted-foreground/60"
          maxLength={100}
        />
        <input
          value={item.speaker || ''}
          onChange={(e) => onUpdate(dayIdx, itemIdx, { speaker: e.target.value || undefined })}
          placeholder="Speaker (optional)"
          className="w-full bg-transparent text-[11px] text-muted-foreground outline-none placeholder:text-muted-foreground/40"
          maxLength={80}
        />
      </div>
      <button
        type="button"
        onClick={() => onRemove(dayIdx, itemIdx)}
        className="p-1 rounded hover:bg-destructive/20 transition-colors mt-0.5 shrink-0"
      >
        <X className="w-3 h-3 text-muted-foreground" />
      </button>
    </div>
  );
}

const uid = () => `ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

interface AgendaTemplate {
  label: string;
  emoji: string;
  description: string;
  days: DayAgenda[];
  isCustom?: boolean;
  id?: string;
}

const CUSTOM_TEMPLATES_KEY = 'admin-custom-agenda-templates';

function loadCustomTemplates(): AgendaTemplate[] {
  try {
    const stored = localStorage.getItem(CUSTOM_TEMPLATES_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveCustomTemplates(templates: AgendaTemplate[]) {
  localStorage.setItem(CUSTOM_TEMPLATES_KEY, JSON.stringify(templates));
}

const AGENDA_TEMPLATES: AgendaTemplate[] = [
  {
    label: 'Conference Day',
    emoji: '🎙️',
    description: 'Keynotes, talks, panels & networking',
    days: [{
      dayLabel: 'Conference Day',
      items: [
        { id: uid(), time: '08:30', title: 'Registration & Welcome Coffee', type: 'break' },
        { id: uid(), time: '09:00', title: 'Opening Keynote', type: 'keynote' },
        { id: uid(), time: '10:00', title: 'Research Presentation I', type: 'talk' },
        { id: uid(), time: '10:45', title: 'Coffee Break', type: 'break' },
        { id: uid(), time: '11:15', title: 'Research Presentation II', type: 'talk' },
        { id: uid(), time: '12:00', title: 'Panel Discussion', type: 'talk' },
        { id: uid(), time: '13:00', title: 'Lunch & Exhibition', type: 'break' },
        { id: uid(), time: '14:30', title: 'Afternoon Keynote', type: 'keynote' },
        { id: uid(), time: '15:30', title: 'Breakout Sessions', type: 'talk' },
        { id: uid(), time: '16:30', title: 'Closing Remarks & Networking', type: 'break' },
      ],
    }],
  },
  {
    label: 'Workshop Day',
    emoji: '🔬',
    description: 'Hands-on sessions with guided practice',
    days: [{
      dayLabel: 'Workshop Day',
      items: [
        { id: uid(), time: '08:30', title: 'Registration & Materials Setup', type: 'break' },
        { id: uid(), time: '09:00', title: 'Workshop Introduction & Theory', type: 'keynote' },
        { id: uid(), time: '10:00', title: 'Hands-On Session I', type: 'workshop' },
        { id: uid(), time: '11:30', title: 'Coffee Break', type: 'break' },
        { id: uid(), time: '12:00', title: 'Hands-On Session II', type: 'workshop' },
        { id: uid(), time: '13:00', title: 'Lunch', type: 'break' },
        { id: uid(), time: '14:00', title: 'Advanced Techniques Demo', type: 'workshop' },
        { id: uid(), time: '15:30', title: 'Practice & Q&A', type: 'workshop' },
        { id: uid(), time: '17:00', title: 'Wrap-Up & Certificates', type: 'break' },
      ],
    }],
  },
  {
    label: 'Multi-Day Conference',
    emoji: '📅',
    description: '3-day event with varied sessions',
    days: [
      {
        dayLabel: 'Day 1 — Opening',
        items: [
          { id: uid(), time: '09:00', title: 'Welcome & Registration', type: 'break' },
          { id: uid(), time: '09:30', title: 'Opening Ceremony', type: 'keynote' },
          { id: uid(), time: '10:30', title: 'Plenary Lecture', type: 'talk' },
          { id: uid(), time: '12:00', title: 'Lunch & Exhibition', type: 'break' },
          { id: uid(), time: '14:00', title: 'Parallel Sessions', type: 'talk' },
          { id: uid(), time: '16:00', title: 'Welcome Reception', type: 'break' },
        ],
      },
      {
        dayLabel: 'Day 2 — Deep Dives',
        items: [
          { id: uid(), time: '09:00', title: 'Morning Keynote', type: 'keynote' },
          { id: uid(), time: '10:00', title: 'Workshop Track A', type: 'workshop' },
          { id: uid(), time: '10:00', title: 'Workshop Track B', type: 'workshop' },
          { id: uid(), time: '12:00', title: 'Lunch', type: 'break' },
          { id: uid(), time: '13:30', title: 'Live Demonstration', type: 'workshop' },
          { id: uid(), time: '15:00', title: 'Poster Session', type: 'talk' },
          { id: uid(), time: '17:00', title: 'Gala Dinner', type: 'break' },
        ],
      },
      {
        dayLabel: 'Day 3 — Closing',
        items: [
          { id: uid(), time: '09:00', title: 'Case Presentations', type: 'talk' },
          { id: uid(), time: '10:30', title: 'Panel: Future Directions', type: 'talk' },
          { id: uid(), time: '12:00', title: 'Awards Ceremony', type: 'keynote' },
          { id: uid(), time: '13:00', title: 'Farewell Lunch', type: 'break' },
        ],
      },
    ],
  },
  {
    label: 'Symposium',
    emoji: '🏛️',
    description: 'Focused talks with expert discussions',
    days: [{
      dayLabel: 'Symposium',
      items: [
        { id: uid(), time: '09:00', title: 'Welcome & Introduction', type: 'break' },
        { id: uid(), time: '09:15', title: 'Invited Lecture I', type: 'keynote' },
        { id: uid(), time: '10:00', title: 'Invited Lecture II', type: 'talk' },
        { id: uid(), time: '10:45', title: 'Discussion & Coffee', type: 'break' },
        { id: uid(), time: '11:15', title: 'Short Oral Presentations', type: 'talk' },
        { id: uid(), time: '12:30', title: 'Lunch', type: 'break' },
        { id: uid(), time: '13:30', title: 'Round Table Discussion', type: 'talk' },
        { id: uid(), time: '15:00', title: 'Closing Summary', type: 'keynote' },
      ],
    }],
  },
];

function applyTemplateWithFreshIds(template: AgendaTemplate): DayAgenda[] {
  return template.days.map((day) => ({
    ...day,
    items: day.items.map((item) => ({ ...item, id: uid() })),
  }));
}

/* ─── Agenda Editor ─── */
function AgendaEditor({ agenda, onChange, categoryColor }: {
  agenda: DayAgenda[];
  onChange: (a: DayAgenda[]) => void;
  categoryColor: string;
}) {
  const [showTemplates, setShowTemplates] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState('');
  const [newTemplateEmoji, setNewTemplateEmoji] = useState('📋');
  const [customTemplates, setCustomTemplates] = useState<AgendaTemplate[]>(loadCustomTemplates);

  const allTemplates = [...AGENDA_TEMPLATES, ...customTemplates];

  const saveAsTemplate = () => {
    if (!newTemplateName.trim() || agenda.length === 0) return;
    const totalSessions = agenda.reduce((sum, d) => sum + d.items.length, 0);
    const newTpl: AgendaTemplate = {
      id: `custom-${Date.now()}`,
      label: newTemplateName.trim(),
      emoji: newTemplateEmoji,
      description: `${agenda.length} day${agenda.length > 1 ? 's' : ''}, ${totalSessions} session${totalSessions !== 1 ? 's' : ''}`,
      days: agenda.map((day) => ({
        ...day,
        items: day.items.map((item) => ({ ...item })),
      })),
      isCustom: true,
    };
    const updated = [...customTemplates, newTpl];
    setCustomTemplates(updated);
    saveCustomTemplates(updated);
    setShowSaveDialog(false);
    setNewTemplateName('');
    setNewTemplateEmoji('📋');
  };

  const deleteCustomTemplate = (id: string) => {
    const updated = customTemplates.filter((t) => t.id !== id);
    setCustomTemplates(updated);
    saveCustomTemplates(updated);
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const addDay = () => {
    onChange([...agenda, { dayLabel: `Day ${agenda.length + 1}`, items: [] }]);
  };

  const removeDay = (dayIndex: number) => {
    onChange(agenda.filter((_, i) => i !== dayIndex));
  };

  const updateDayLabel = (dayIndex: number, label: string) => {
    const updated = [...agenda];
    updated[dayIndex] = { ...updated[dayIndex], dayLabel: label };
    onChange(updated);
  };

  const addItem = (dayIndex: number) => {
    const updated = [...agenda];
    const newItem: AgendaItem = {
      id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time: '09:00',
      title: '',
      type: 'talk',
    };
    updated[dayIndex] = { ...updated[dayIndex], items: [...updated[dayIndex].items, newItem] };
    onChange(updated);
  };

  const updateItem = (dayIndex: number, itemIndex: number, patch: Partial<AgendaItem>) => {
    const updated = [...agenda];
    const items = [...updated[dayIndex].items];
    items[itemIndex] = { ...items[itemIndex], ...patch };
    updated[dayIndex] = { ...updated[dayIndex], items };
    onChange(updated);
  };

  const removeItem = (dayIndex: number, itemIndex: number) => {
    const updated = [...agenda];
    updated[dayIndex] = {
      ...updated[dayIndex],
      items: updated[dayIndex].items.filter((_, i) => i !== itemIndex),
    };
    onChange(updated);
  };

  const duplicateDay = (dayIndex: number) => {
    const source = agenda[dayIndex];
    const newDay: DayAgenda = {
      dayLabel: `${source.dayLabel} (copy)`,
      items: source.items.map((item) => ({
        ...item,
        id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      })),
    };
    onChange([...agenda, newDay]);
  };

  const handleDragEnd = (dayIdx: number) => (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const updated = [...agenda];
    const items = [...updated[dayIdx].items];
    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);
    updated[dayIdx] = { ...updated[dayIdx], items: arrayMove(items, oldIndex, newIndex) };
    onChange(updated);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs tracking-[0.2em] uppercase text-muted-foreground flex items-center gap-2">
          <Clock className="w-3.5 h-3.5" /> Day-by-Day Agenda
        </h3>
        <div className="flex items-center gap-1.5">
          {/* Save as template */}
          {agenda.length > 0 && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowSaveDialog(!showSaveDialog)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-colors"
                title="Save current agenda as template"
              >
                <Save className="w-3 h-3" /> Save
              </button>
              {showSaveDialog && (
                <div className="absolute right-0 top-full mt-1 w-72 z-50 rounded-xl border border-border/50 bg-card shadow-xl p-3 space-y-2.5">
                  <p className="text-xs font-semibold text-foreground">Save as Custom Template</p>
                  <div className="flex gap-2">
                    <select
                      value={newTemplateEmoji}
                      onChange={(e) => setNewTemplateEmoji(e.target.value)}
                      className="w-12 bg-muted/30 border border-border/50 rounded px-1 py-1.5 text-center text-sm"
                    >
                      {['📋', '🎯', '💡', '🏥', '🦷', '⚡', '🌟', '📌', '🎓', '🔧'].map((e) => (
                        <option key={e} value={e}>{e}</option>
                      ))}
                    </select>
                    <input
                      value={newTemplateName}
                      onChange={(e) => setNewTemplateName(e.target.value)}
                      placeholder="Template name..."
                      className="flex-1 bg-muted/30 border border-border/50 rounded px-2.5 py-1.5 text-xs text-foreground outline-none placeholder:text-muted-foreground/60"
                      maxLength={40}
                      autoFocus
                      onKeyDown={(e) => e.key === 'Enter' && saveAsTemplate()}
                    />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-muted-foreground">
                      {agenda.length} day{agenda.length !== 1 ? 's' : ''}, {agenda.reduce((s, d) => s + d.items.length, 0)} sessions
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => { setShowSaveDialog(false); setNewTemplateName(''); }}
                        className="px-2.5 py-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={saveAsTemplate}
                        disabled={!newTemplateName.trim()}
                        className="px-3 py-1 text-[11px] font-medium rounded-full bg-primary text-primary-foreground disabled:opacity-40 transition-colors"
                      >
                        Save Template
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Templates dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowTemplates(!showTemplates)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-colors"
            >
              <LayoutTemplate className="w-3 h-3" /> Templates <ChevronDown className={`w-3 h-3 transition-transform ${showTemplates ? 'rotate-180' : ''}`} />
            </button>
            {showTemplates && (
              <div className="absolute right-0 top-full mt-1 w-72 z-50 rounded-xl border border-border/50 bg-card shadow-xl overflow-hidden max-h-80 overflow-y-auto">
                {/* Built-in templates */}
                <div className="px-3 py-1.5 bg-muted/30 border-b border-border/30">
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Built-in</span>
                </div>
                {AGENDA_TEMPLATES.map((tpl, i) => (
                  <button
                    key={`builtin-${i}`}
                    type="button"
                    onClick={() => {
                      onChange([...agenda, ...applyTemplateWithFreshIds(tpl)]);
                      setShowTemplates(false);
                    }}
                    className="w-full text-left px-3 py-2.5 hover:bg-muted/30 transition-colors border-b border-border/20"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base">{tpl.emoji}</span>
                      <div>
                        <p className="text-xs font-semibold text-foreground">{tpl.label}</p>
                        <p className="text-[10px] text-muted-foreground">{tpl.description}</p>
                      </div>
                      <span className="ml-auto text-[10px] text-muted-foreground/60">{tpl.days.length}d</span>
                    </div>
                  </button>
                ))}

                {/* Custom templates */}
                {customTemplates.length > 0 && (
                  <>
                    <div className="px-3 py-1.5 bg-muted/30 border-b border-border/30 border-t border-border/30">
                      <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                        <Bookmark className="w-3 h-3" /> My Templates
                      </span>
                    </div>
                    {customTemplates.map((tpl) => (
                      <div
                        key={tpl.id}
                        className="flex items-center hover:bg-muted/30 transition-colors border-b border-border/20 last:border-b-0"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onChange([...agenda, ...applyTemplateWithFreshIds(tpl)]);
                            setShowTemplates(false);
                          }}
                          className="flex-1 text-left px-3 py-2.5"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-base">{tpl.emoji}</span>
                            <div>
                              <p className="text-xs font-semibold text-foreground">{tpl.label}</p>
                              <p className="text-[10px] text-muted-foreground">{tpl.description}</p>
                            </div>
                            <span className="ml-auto text-[10px] text-muted-foreground/60">{tpl.days.length}d</span>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteCustomTemplate(tpl.id!);
                          }}
                          className="p-1.5 mr-2 rounded hover:bg-destructive/20 transition-colors"
                          title="Delete template"
                        >
                          <Trash2 className="w-3 h-3 text-destructive/60" />
                        </button>
                      </div>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={addDay}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-colors"
          >
            <Plus className="w-3 h-3" /> Add Day
          </button>
        </div>
      </div>

      {agenda.length === 0 && (
        <div className="text-center py-6 rounded-xl border border-dashed border-border/50">
          <LayoutTemplate className="w-8 h-8 mx-auto text-muted-foreground/40 mb-2" />
          <p className="text-xs text-muted-foreground">No agenda configured yet</p>
          <p className="text-[10px] text-muted-foreground/60 mt-0.5 mb-3">Start from a template or build from scratch</p>
          <div className="flex flex-wrap justify-center gap-2">
            {allTemplates.map((tpl, i) => (
              <button
                key={tpl.id || `tpl-${i}`}
                type="button"
                onClick={() => onChange(applyTemplateWithFreshIds(tpl))}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full border border-border/50 hover:bg-muted/30 transition-colors text-muted-foreground hover:text-foreground"
              >
                <span>{tpl.emoji}</span> {tpl.label}
              </button>
            ))}
            <button
              type="button"
              onClick={addDay}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full transition-colors"
              style={{ background: `${categoryColor}20`, color: categoryColor }}
            >
              <Plus className="w-3 h-3" /> Blank Day
            </button>
          </div>
        </div>
      )}

      {agenda.map((day, dayIdx) => (
        <div key={dayIdx} className="rounded-xl border border-border/50 overflow-hidden">
          {/* Day header */}
          <div className="flex items-center gap-2 px-3 py-2.5 bg-muted/20 border-b border-border/30">
            <input
              value={day.dayLabel}
              onChange={(e) => updateDayLabel(dayIdx, e.target.value)}
              className="flex-1 bg-transparent text-sm font-semibold text-foreground outline-none placeholder:text-muted-foreground"
              placeholder="Day label..."
              maxLength={30}
            />
            <button
              type="button"
              onClick={() => duplicateDay(dayIdx)}
              className="p-1 rounded hover:bg-muted/50 transition-colors"
              title="Duplicate day"
            >
              <Copy className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
            <button
              type="button"
              onClick={() => removeDay(dayIdx)}
              className="p-1 rounded hover:bg-destructive/20 transition-colors"
              title="Remove day"
            >
              <Trash2 className="w-3.5 h-3.5 text-destructive/70" />
            </button>
          </div>

          {/* Items with drag-and-drop */}
          <div className="p-3 space-y-2">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd(dayIdx)}
              modifiers={[restrictToVerticalAxis, restrictToParentElement]}
            >
              <SortableContext items={day.items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
                {day.items.map((item, itemIdx) => (
                  <SortableAgendaItem
                    key={item.id}
                    item={item}
                    dayIdx={dayIdx}
                    itemIdx={itemIdx}
                    onUpdate={updateItem}
                    onRemove={removeItem}
                  />
                ))}
              </SortableContext>
            </DndContext>

            <button
              type="button"
              onClick={() => addItem(dayIdx)}
              className="w-full py-2 rounded-lg border border-dashed border-border/50 text-xs text-muted-foreground hover:text-foreground hover:bg-muted/20 transition-colors flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3 h-3" /> Add Session
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
const EventFormModal = ({ isOpen, onClose, onSave, editEvent }: EventModalProps) => {
  const isEditMode = !!editEvent;
  const [title, setTitle] = useState(editEvent?.title ?? '');
  const [description, setDescription] = useState(editEvent?.description ?? '');
  const [date, setDate] = useState(editEvent?.date ?? '');
  const [endDate, setEndDate] = useState(editEvent?.endDate ?? '');
  const [location, setLocation] = useState(editEvent?.location ?? '');
  const [country, setCountry] = useState(editEvent?.country ?? '');
  const [city, setCity] = useState(editEvent?.city ?? '');
  const [lat, setLat] = useState(editEvent ? String(editEvent.lat) : '');
  const [lng, setLng] = useState(editEvent ? String(editEvent.lng) : '');
  const [category, setCategory] = useState<EventCategory>(editEvent?.category ?? 'General');
  const [tagsInput, setTagsInput] = useState(editEvent?.tags.join(', ') ?? '');
  const [price, setPrice] = useState(editEvent?.price ?? '');
  const [attendees, setAttendees] = useState(editEvent ? String(editEvent.attendees) : '');
  const [maxAttendees, setMaxAttendees] = useState(editEvent ? String(editEvent.maxAttendees) : '');
  const [registrationDeadline, setRegistrationDeadline] = useState(editEvent?.registrationDeadline ?? '');
  const [registrationUrl, setRegistrationUrl] = useState(editEvent?.registrationUrl ?? '');
  const [isFeatured, setIsFeatured] = useState(editEvent?.isFeatured ?? false);
  const [cardType, setCardType] = useState<'holographic' | 'liquid' | 'portal'>(editEvent?.cardType ?? 'holographic');
  const [thumbnail, setThumbnail] = useState<string | undefined>(editEvent?.thumbnail);
  const [gallery, setGallery] = useState<string[]>(editEvent?.gallery ?? []);
  const [speakerName, setSpeakerName] = useState('');
  const [speakerTitle, setSpeakerTitle] = useState('');
  const [speakers, setSpeakers] = useState<Speaker[]>(editEvent?.speakers ?? []);
  const [showSpeakerPicker, setShowSpeakerPicker] = useState(false);
  const [speakerSearch, setSpeakerSearch] = useState('');
  const [agenda, setAgenda] = useState<DayAgenda[]>(editEvent?.agenda ?? []);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const speakerDirectory = getStoredSpeakers();
  const availableSpeakers = speakerDirectory.filter(
    sp => !speakers.some(s => s.id === sp.id) &&
      (speakerSearch === '' || sp.name.toLowerCase().includes(speakerSearch.toLowerCase()))
  );

  const addSpeakerFromDirectory = (sp: SpeakerProfile) => {
    setSpeakers(prev => [...prev, { id: sp.id, name: sp.name, title: sp.title, avatar: sp.avatar }]);
    setSpeakerSearch('');
    setShowSpeakerPicker(false);
  };

  const addSpeaker = () => {
    if (!speakerName.trim()) return;
    setSpeakers((prev) => [
      ...prev,
      { id: `sp-${Date.now()}`, name: speakerName.trim(), title: speakerTitle.trim(), avatar: '' },
    ]);
    setSpeakerName('');
    setSpeakerTitle('');
  };

  const removeSpeaker = (id: string) => {
    setSpeakers((prev) => prev.filter((s) => s.id !== id));
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = 'Title is required';
    if (title.trim().length > 100) errs.title = 'Max 100 characters';
    if (!description.trim()) errs.description = 'Description is required';
    if (description.trim().length > 500) errs.description = 'Max 500 characters';
    if (!date) errs.date = 'Start date is required';
    if (!location.trim()) errs.location = 'Venue is required';
    if (!country.trim()) errs.country = 'Country is required';
    if (!city.trim()) errs.city = 'City is required';
    if (!price.trim()) errs.price = 'Price is required';
    if (!maxAttendees || parseInt(maxAttendees) <= 0) errs.maxAttendees = 'Must be > 0';
    if (!registrationDeadline) errs.registrationDeadline = 'Deadline is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    const eventData: DentalEvent = {
      id: editEvent?.id ?? `custom-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      date,
      endDate: endDate || undefined,
      location: location.trim(),
      country: country.trim(),
      city: city.trim(),
      lat: parseFloat(lat) || 0,
      lng: parseFloat(lng) || 0,
      category,
      tags: tagsInput.split(',').map((t) => t.trim()).filter(Boolean),
      image: '',
      thumbnail,
      gallery: gallery.length > 0 ? gallery : undefined,
      agenda: agenda.length > 0 ? agenda : undefined,
      speakers,
      attendees: parseInt(attendees) || 0,
      maxAttendees: parseInt(maxAttendees) || 100,
      price: price.trim(),
      isFeatured,
      registrationDeadline,
      registrationUrl: registrationUrl.trim() || undefined,
      cardType,
    };

    onSave(eventData);
    onClose();
  };

  const resetForm = () => {
    setTitle(''); setDescription(''); setDate(''); setEndDate('');
    setLocation(''); setCountry(''); setCity(''); setLat(''); setLng('');
    setCategory('General'); setTagsInput(''); setPrice('');
    setAttendees(''); setMaxAttendees(''); setRegistrationDeadline('');
    setRegistrationUrl(''); setIsFeatured(false); setCardType('holographic');
    setThumbnail(undefined); setGallery([]);
    setSpeakers([]); setSpeakerName(''); setSpeakerTitle('');
    setAgenda([]);
    setErrors({});
  };

  const categoryColor = CATEGORY_COLORS[category];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[5vh] sm:pt-[8vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="absolute inset-0 bg-background/80 backdrop-blur-xl"
            onClick={onClose}
          />

          <motion.div
            className="relative z-10 w-full max-w-2xl mx-4 max-h-[85vh] bg-card border border-border/50 rounded-2xl overflow-hidden flex flex-col"
            initial={{ opacity: 0, y: -30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border/50">
              <div className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: `${categoryColor}20` }}
                >
                  {isEditMode
                    ? <Pencil className="w-4 h-4" style={{ color: categoryColor }} />
                    : <Plus className="w-4 h-4" style={{ color: categoryColor }} />
                  }
                </div>
                <h2 className="font-display text-lg font-bold text-foreground">
                  {isEditMode ? 'Edit Event' : 'Add New Event'}
                </h2>
              </div>
              <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted/50 transition-colors">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            {/* Form */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Title & Description */}
              <div className="space-y-3">
                <h3 className="text-xs tracking-[0.2em] uppercase text-muted-foreground flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5" /> Event Details
                </h3>
                <div>
                  <Label htmlFor="title" className="text-xs text-muted-foreground">Title *</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. World Orthodontic Congress 2026"
                    className="mt-1 bg-muted/30 border-border/50"
                    maxLength={100}
                  />
                  {errors.title && <p className="text-[11px] text-destructive mt-1">{errors.title}</p>}
                </div>
                <div>
                  <Label htmlFor="description" className="text-xs text-muted-foreground">Description *</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief overview of the event..."
                    className="mt-1 bg-muted/30 border-border/50 min-h-[80px]"
                    maxLength={500}
                  />
                  {errors.description && <p className="text-[11px] text-destructive mt-1">{errors.description}</p>}
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="date" className="text-xs text-muted-foreground">Start Date *</Label>
                  <Input
                    id="date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1 bg-muted/30 border-border/50"
                  />
                  {errors.date && <p className="text-[11px] text-destructive mt-1">{errors.date}</p>}
                </div>
                <div>
                  <Label htmlFor="endDate" className="text-xs text-muted-foreground">End Date</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="mt-1 bg-muted/30 border-border/50"
                  />
                </div>
              </div>

              {/* Location */}
              <div className="space-y-3">
                <h3 className="text-xs tracking-[0.2em] uppercase text-muted-foreground flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5" /> Location
                </h3>
                <div>
                  <Label htmlFor="location" className="text-xs text-muted-foreground">Venue Name *</Label>
                  <Input
                    id="location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Tokyo International Forum"
                    className="mt-1 bg-muted/30 border-border/50"
                    maxLength={150}
                  />
                  {errors.location && <p className="text-[11px] text-destructive mt-1">{errors.location}</p>}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="city" className="text-xs text-muted-foreground">City *</Label>
                    <Input
                      id="city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Tokyo"
                      className="mt-1 bg-muted/30 border-border/50"
                      maxLength={100}
                    />
                    {errors.city && <p className="text-[11px] text-destructive mt-1">{errors.city}</p>}
                  </div>
                  <div>
                    <Label htmlFor="country" className="text-xs text-muted-foreground">Country *</Label>
                    <Input
                      id="country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="Japan"
                      className="mt-1 bg-muted/30 border-border/50"
                      maxLength={100}
                    />
                    {errors.country && <p className="text-[11px] text-destructive mt-1">{errors.country}</p>}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="lat" className="text-xs text-muted-foreground">Latitude</Label>
                    <Input
                      id="lat"
                      type="number"
                      step="any"
                      value={lat}
                      onChange={(e) => setLat(e.target.value)}
                      placeholder="35.6762"
                      className="mt-1 bg-muted/30 border-border/50"
                    />
                  </div>
                  <div>
                    <Label htmlFor="lng" className="text-xs text-muted-foreground">Longitude</Label>
                    <Input
                      id="lng"
                      type="number"
                      step="any"
                      value={lng}
                      onChange={(e) => setLng(e.target.value)}
                      placeholder="139.6503"
                      className="mt-1 bg-muted/30 border-border/50"
                    />
                  </div>
                </div>
              </div>

              {/* Category & Card Type */}
              <div className="space-y-3">
                <h3 className="text-xs tracking-[0.2em] uppercase text-muted-foreground flex items-center gap-2">
                  <Tag className="w-3.5 h-3.5" /> Classification
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">Category *</Label>
                    <Select value={category} onValueChange={(v) => setCategory(v as EventCategory)}>
                      <SelectTrigger className="mt-1 bg-muted/30 border-border/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ALL_CATEGORIES.map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            <span className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full" style={{ background: CATEGORY_COLORS[cat] }} />
                              {cat}
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Card Style</Label>
                    <Select value={cardType} onValueChange={(v) => setCardType(v as typeof cardType)}>
                      <SelectTrigger className="mt-1 bg-muted/30 border-border/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CARD_TYPES.map((t) => (
                          <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="tags" className="text-xs text-muted-foreground">Tags (comma-separated)</Label>
                  <Input
                    id="tags"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="Research, Digital, AI, Clear Aligners"
                    className="mt-1 bg-muted/30 border-border/50"
                    maxLength={200}
                  />
                </div>
                <div className="flex items-center gap-3">
                  <Switch checked={isFeatured} onCheckedChange={setIsFeatured} />
                  <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Star className="w-3.5 h-3.5 text-glow-gold" /> Featured Event
                  </Label>
                </div>
              </div>

              {/* Pricing & Capacity */}
              <div className="space-y-3">
                <h3 className="text-xs tracking-[0.2em] uppercase text-muted-foreground flex items-center gap-2">
                  <DollarSign className="w-3.5 h-3.5" /> Pricing & Capacity
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label htmlFor="price" className="text-xs text-muted-foreground">Price *</Label>
                    <Input
                      id="price"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="$1,200"
                      className="mt-1 bg-muted/30 border-border/50"
                      maxLength={20}
                    />
                    {errors.price && <p className="text-[11px] text-destructive mt-1">{errors.price}</p>}
                  </div>
                  <div>
                    <Label htmlFor="attendees" className="text-xs text-muted-foreground">Current Attendees</Label>
                    <Input
                      id="attendees"
                      type="number"
                      value={attendees}
                      onChange={(e) => setAttendees(e.target.value)}
                      placeholder="0"
                      className="mt-1 bg-muted/30 border-border/50"
                      min={0}
                    />
                  </div>
                  <div>
                    <Label htmlFor="maxAttendees" className="text-xs text-muted-foreground">Max Capacity *</Label>
                    <Input
                      id="maxAttendees"
                      type="number"
                      value={maxAttendees}
                      onChange={(e) => setMaxAttendees(e.target.value)}
                      placeholder="500"
                      className="mt-1 bg-muted/30 border-border/50"
                      min={1}
                    />
                    {errors.maxAttendees && <p className="text-[11px] text-destructive mt-1">{errors.maxAttendees}</p>}
                  </div>
                </div>
                <div>
                  <Label htmlFor="deadline" className="text-xs text-muted-foreground">Registration Deadline *</Label>
                  <Input
                    id="deadline"
                    type="date"
                    value={registrationDeadline}
                    onChange={(e) => setRegistrationDeadline(e.target.value)}
                    className="mt-1 bg-muted/30 border-border/50"
                  />
                  {errors.registrationDeadline && <p className="text-[11px] text-destructive mt-1">{errors.registrationDeadline}</p>}
                </div>
                <div>
                  <Label htmlFor="registrationUrl" className="text-xs text-muted-foreground">Registration URL</Label>
                  <Input
                    id="registrationUrl"
                    type="url"
                    value={registrationUrl}
                    onChange={(e) => setRegistrationUrl(e.target.value)}
                    placeholder="https://example.com/register"
                    className="mt-1 bg-muted/30 border-border/50"
                    maxLength={500}
                  />
                </div>
              </div>

              {/* Media */}
              <div className="space-y-3">
                <h3 className="text-xs tracking-[0.2em] uppercase text-muted-foreground flex items-center gap-2">
                  <ImageIcon className="w-3.5 h-3.5" /> Media
                </h3>
                <SingleImageUpload
                  label="Thumbnail"
                  value={thumbnail}
                  onChange={setThumbnail}
                />
                <GalleryUpload value={gallery} onChange={setGallery} />
              </div>

              {/* Speakers */}
              <div className="space-y-3">
                <h3 className="text-xs tracking-[0.2em] uppercase text-muted-foreground flex items-center gap-2">
                  <User className="w-3.5 h-3.5" /> Speakers
                </h3>
                {speakers.length > 0 && (
                  <div className="space-y-2">
                    {speakers.map((s) => (
                      <div key={s.id} className="flex items-center gap-2 p-2 rounded-lg bg-muted/30">
                        {s.avatar ? (
                          <img src={s.avatar} alt={s.name} className="w-7 h-7 rounded-full object-cover flex-shrink-0" />
                        ) : (
                          <div
                            className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                            style={{ background: `${categoryColor}20`, color: categoryColor }}
                          >
                            {s.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-foreground truncate">{s.name}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{s.title}</p>
                        </div>
                        <button
                          onClick={() => removeSpeaker(s.id)}
                          className="p-1 rounded hover:bg-muted/50 transition-colors"
                        >
                          <X className="w-3 h-3 text-muted-foreground" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Pick from directory */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowSpeakerPicker(!showSpeakerPicker)}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-border/50 hover:bg-muted/30 transition-colors text-xs text-muted-foreground hover:text-foreground"
                  >
                    <Plus className="w-3.5 h-3.5" /> Pick from Speaker Directory
                  </button>
                  {showSpeakerPicker && (
                    <div className="absolute top-full left-0 right-0 mt-1 z-20 rounded-xl border border-border bg-popover shadow-lg p-2 max-h-48 overflow-y-auto">
                      <input
                        type="text"
                        value={speakerSearch}
                        onChange={(e) => setSpeakerSearch(e.target.value)}
                        placeholder="Search speakers…"
                        className="w-full px-2 py-1.5 rounded-lg bg-muted text-xs text-foreground placeholder:text-muted-foreground outline-none mb-1"
                        autoFocus
                      />
                      {availableSpeakers.length > 0 ? availableSpeakers.slice(0, 8).map(sp => (
                        <button
                          key={sp.id}
                          type="button"
                          onClick={() => addSpeakerFromDirectory(sp)}
                          className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-muted/50 transition-colors text-left"
                        >
                          {sp.avatar ? (
                            <img src={sp.avatar} alt={sp.name} className="w-6 h-6 rounded-full object-cover" />
                          ) : (
                            <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-[9px] font-bold text-primary">
                              {sp.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium text-foreground truncate">{sp.name}</p>
                            <p className="text-[10px] text-muted-foreground truncate">{sp.specialty}</p>
                          </div>
                        </button>
                      )) : (
                        <p className="text-[11px] text-muted-foreground text-center py-2">No speakers available</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Or add manually */}
                <p className="text-[10px] text-muted-foreground text-center">— or add manually —</p>
                <div className="flex gap-2">
                  <Input
                    value={speakerName}
                    onChange={(e) => setSpeakerName(e.target.value)}
                    placeholder="Speaker name"
                    className="bg-muted/30 border-border/50 text-sm"
                    maxLength={80}
                  />
                  <Input
                    value={speakerTitle}
                    onChange={(e) => setSpeakerTitle(e.target.value)}
                    placeholder="Title / role"
                    className="bg-muted/30 border-border/50 text-sm"
                    maxLength={100}
                  />
                  <button
                    type="button"
                    onClick={addSpeaker}
                    className="flex-shrink-0 px-3 rounded-lg border border-border/50 hover:bg-muted/50 transition-colors text-xs text-muted-foreground hover:text-foreground"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
              </div>

              {/* Agenda Editor */}
              <AgendaEditor agenda={agenda} onChange={setAgenda} categoryColor={categoryColor} />
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-border/50 bg-muted/20">
              <button
                onClick={() => { onClose(); }}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Cancel
              </button>
              <motion.button
                onClick={handleSubmit}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium text-primary-foreground"
                style={{ background: categoryColor }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {isEditMode ? <Pencil className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {isEditMode ? 'Save Changes' : 'Add Event'}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default EventFormModal;
