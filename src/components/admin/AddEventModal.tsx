import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, MapPin, Calendar, Users, DollarSign, Tag, User, Globe, Star, Pencil, ImageIcon } from 'lucide-react';
import { DentalEvent, EventCategory, CATEGORY_COLORS, Speaker } from '@/data/events';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { SingleImageUpload, GalleryUpload } from './ImageUpload';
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
  const [errors, setErrors] = useState<Record<string, string>>({});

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
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                          style={{ background: `${categoryColor}20`, color: categoryColor }}
                        >
                          {s.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                        </div>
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
