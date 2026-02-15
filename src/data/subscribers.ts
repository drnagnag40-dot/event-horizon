export interface Subscriber {
  id: string;
  email: string;
  firstName: string;
  lastName?: string;
  professionalRole: string;
  eventInterests: string[];
  geographicInterest: string;
  notificationFrequency: string;
  subscribedAt: string;
}

const STORAGE_KEY = 'admin-subscribers';

export const getSubscribers = (): Subscriber[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

export const addSubscriber = (data: Omit<Subscriber, 'id' | 'subscribedAt'>): { success: boolean; message: string } => {
  const subscribers = getSubscribers();
  const exists = subscribers.some((s) => s.email.toLowerCase() === data.email.toLowerCase());
  if (exists) return { success: false, message: 'This email is already subscribed.' };

  const newSub: Subscriber = {
    ...data,
    id: crypto.randomUUID(),
    subscribedAt: new Date().toISOString(),
  };
  subscribers.push(newSub);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(subscribers));
  return { success: true, message: 'Successfully subscribed!' };
};

export const removeSubscriber = (id: string) => {
  const subscribers = getSubscribers().filter((s) => s.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(subscribers));
};

export const clearSubscribers = () => {
  localStorage.removeItem(STORAGE_KEY);
};

export const exportSubscribersCSV = (subscribers: Subscriber[]): string => {
  const headers = ['Email', 'First Name', 'Last Name', 'Professional Role', 'Event Interests', 'Geographic Interest', 'Notification Frequency', 'Subscribed At'];
  const esc = (v: string) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = subscribers.map((s) => [
    esc(s.email), esc(s.firstName), esc(s.lastName || ''), esc(s.professionalRole),
    esc(s.eventInterests.join('; ')), esc(s.geographicInterest),
    esc(s.notificationFrequency), esc(s.subscribedAt),
  ].join(','));
  return [headers.join(','), ...rows].join('\n');
};
