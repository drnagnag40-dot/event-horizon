import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { CATEGORY_COLORS, EventCategory } from '@/data/events';

const trafficData = [
  { date: 'Jan', views: 4200, clicks: 320, registrations: 180 },
  { date: 'Feb', views: 5800, clicks: 480, registrations: 240 },
  { date: 'Mar', views: 7100, clicks: 610, registrations: 310 },
  { date: 'Apr', views: 6400, clicks: 520, registrations: 280 },
  { date: 'May', views: 8900, clicks: 730, registrations: 420 },
  { date: 'Jun', views: 11200, clicks: 890, registrations: 510 },
  { date: 'Jul', views: 9800, clicks: 760, registrations: 390 },
];

const sourceData = [
  { source: 'Organic', visits: 12400 },
  { source: 'Social', visits: 8200 },
  { source: 'Email', visits: 5600 },
  { source: 'Referral', visits: 3800 },
  { source: 'Direct', visits: 6100 },
];

const categoryData: { name: EventCategory; value: number }[] = [
  { name: 'Orthodontics', value: 28 },
  { name: 'Implants', value: 22 },
  { name: 'Cosmetic', value: 18 },
  { name: 'Radiology', value: 14 },
  { name: 'Pediatric', value: 10 },
  { name: 'Endodontics', value: 8 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-lg">
      <p className="text-xs font-medium text-foreground mb-1">{label}</p>
      {payload.map((item: any) => (
        <p key={item.name} className="text-xs text-muted-foreground">
          {item.name}: <span className="font-medium text-foreground">{item.value.toLocaleString()}</span>
        </p>
      ))}
    </div>
  );
};

const AdminTrafficCharts = () => {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-display font-bold text-foreground">Traffic & Analytics</h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Area Chart - Page Views */}
        <div className="lg:col-span-2 rounded-xl border border-border/50 bg-card p-5">
          <h3 className="text-sm font-medium text-foreground mb-4">Page Views & Engagement</h3>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={trafficData}>
              <defs>
                <linearGradient id="viewsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(245, 80%, 67%)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(245, 80%, 67%)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="clicksGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(190, 90%, 55%)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(190, 90%, 55%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(230, 15%, 15%)" strokeOpacity={0.5} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(220, 10%, 55%)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'hsl(220, 10%, 55%)' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="views" stroke="hsl(245, 80%, 67%)" fill="url(#viewsGrad)" strokeWidth={2} name="Views" />
              <Area type="monotone" dataKey="clicks" stroke="hsl(190, 90%, 55%)" fill="url(#clicksGrad)" strokeWidth={2} name="Clicks" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart - Category Distribution */}
        <div className="rounded-xl border border-border/50 bg-card p-5">
          <h3 className="text-sm font-medium text-foreground mb-4">Category Interest</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={75}
                paddingAngle={3}
                dataKey="value"
              >
                {categoryData.map((entry) => (
                  <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-1.5 mt-2">
            {categoryData.map((cat) => (
              <div key={cat.name} className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[cat.name] }} />
                <span className="text-[10px] text-muted-foreground">{cat.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bar Chart - Traffic Sources */}
      <div className="rounded-xl border border-border/50 bg-card p-5">
        <h3 className="text-sm font-medium text-foreground mb-4">Traffic Sources</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={sourceData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(230, 15%, 15%)" strokeOpacity={0.5} horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 11, fill: 'hsl(220, 10%, 55%)' }} axisLine={false} tickLine={false} />
            <YAxis dataKey="source" type="category" tick={{ fontSize: 11, fill: 'hsl(220, 10%, 55%)' }} axisLine={false} tickLine={false} width={60} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="visits" fill="hsl(245, 80%, 67%)" radius={[0, 6, 6, 0]} barSize={20} name="Visits" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AdminTrafficCharts;
