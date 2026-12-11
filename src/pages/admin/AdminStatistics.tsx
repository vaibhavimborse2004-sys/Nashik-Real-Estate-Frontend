import { adminApi } from '@/api/adminApi';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/ui/StatCard';
import { AsyncContent } from '@/components/common/States';
import { useApi } from '@/hooks/useApi';
import { capitalize, formatPrice } from '@/utils/format';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  Legend, LineChart, Line, CartesianGrid
} from 'recharts';

const NAVY = '#1B2E4B';
const ORANGE = '#F97316';
const EMERALD = '#059669';
const AMBER = '#D97706';
const SLATE = '#94a3b8';
const PURPLE = '#7C3AED';
const STATUS_COLORS: Record<string, string> = { active: EMERALD, pending: AMBER, sold: SLATE, rented: '#3B82F6' };
const TYPE_ORDER = ['house', 'apartment'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-100 rounded-lg shadow-lg px-3 py-2">
      {label && <p className="text-xs font-semibold text-navy mb-1">{label}</p>}
      {payload.map((entry: any, i: number) => (
        <p key={i} className="text-xs" style={{ color: entry.color || NAVY }}>
          {entry.name}: <strong>{entry.value}</strong>
        </p>
      ))}
    </div>
  );
};

export default function AdminStatistics() {
  const { data, loading, error, reload } = useApi(() => adminApi.statistics());

  const statusData = (data?.statusDistribution ?? []).map((d) => ({ name: capitalize(d.name), value: d.value, color: STATUS_COLORS[d.name] ?? SLATE }));
  const typeData = TYPE_ORDER.map((t) => ({ type: capitalize(t), count: data?.typeDistribution.find((d) => d.name === t)?.value ?? 0 }));
  const monthlyData = data?.monthlyGrowth ?? [];
  const priceData = data?.priceRanges ?? [];

  const stats = data && [
    { label: 'Total Listed Value', value: formatPrice(data.totalValue), icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={ORANGE} strokeWidth="2" aria-hidden><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>, iconBg: 'bg-orange-50', change: 'Total listings value', changeType: 'up' as const },
    { label: 'Avg. Property Price', value: formatPrice(data.avgPrice), icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={NAVY} strokeWidth="2" aria-hidden><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>, iconBg: 'bg-navy-50', change: 'Across all listings', changeType: 'neutral' as const },
    { label: 'Active Rate', value: `${data.activeRate}%`, icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={EMERALD} strokeWidth="2" aria-hidden><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>, iconBg: 'bg-emerald-50', change: 'Of all listings', changeType: 'neutral' as const },
    { label: 'Approval Rate', value: `${data.approvalRate}%`, icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={PURPLE} strokeWidth="2" aria-hidden><path d="M9 11l3 3L22 4" /></svg>, iconBg: 'bg-purple-50', change: 'Properties approved', changeType: 'up' as const },
  ];

  return (
    <DashboardLayout variant="admin">
      <div className="mb-8">
            <h1 className="text-2xl font-bold text-navy font-display">Statistics</h1>
            <p className="text-sm text-slate-500 mt-1">Platform analytics and performance metrics.</p>
          </div>


      <AsyncContent loading={loading} error={error} onRetry={reload} hasData={!!data} isEmpty={false} empty={null} loadingMessage="Loading statistics…">
        {data && stats && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {stats.map(s => <StatCard key={s.label} {...s} />)}
            </div>

          <div className="grid lg:grid-cols-2 gap-6 mb-6">
            {/* Status Pie */}
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6">
              <h2 className="font-semibold text-navy font-display text-sm mb-4">Property Status Distribution</h2>
              <div className="flex items-center gap-4">
                <ResponsiveContainer width="60%" height={180}>
                  <PieChart>
                    <Pie data={statusData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value">
                      {statusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-col gap-2.5">
                  {statusData.map(d => (
                    <div key={d.name} className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: d.color }} />
                      <span className="text-xs text-slate-600">{d.name}</span>
                      <span className="text-xs font-bold text-navy ml-auto">{d.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Type Bar */}
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6">
              <h2 className="font-semibold text-navy font-display text-sm mb-4">Listings by Property Type</h2>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={typeData} margin={{ top: 4, right: 4, bottom: 4, left: -20 }}>
                  <XAxis dataKey="type" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" fill={NAVY} radius={[4, 4, 0, 0]} name="Listings" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Monthly Growth */}
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6">
              <h2 className="font-semibold text-navy font-display text-sm mb-4">Monthly Growth (6 months)</h2>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={monthlyData} margin={{ top: 4, right: 4, bottom: 4, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Line type="monotone" dataKey="listings" stroke={NAVY} strokeWidth={2} dot={{ r: 3 }} name="Listings" />
                  <Line type="monotone" dataKey="users" stroke={ORANGE} strokeWidth={2} dot={{ r: 3 }} name="New Users" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Price Range */}
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6">
              <h2 className="font-semibold text-navy font-display text-sm mb-4">Listings by Price Range</h2>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={priceData} margin={{ top: 4, right: 4, bottom: 4, left: -20 }}>
                  <XAxis dataKey="range" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" fill={ORANGE} radius={[4, 4, 0, 0]} name="Listings" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          </>
        )}
      </AsyncContent>
    </DashboardLayout>
  );
}
