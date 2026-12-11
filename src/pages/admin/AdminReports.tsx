import { useState } from 'react';
import { reportApi, type DateRange, type ExportType, type TrendPoint } from '@/api/reportApi';
import { getErrorMessage } from '@/api/client';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/ui/StatCard';
import { Button } from '@/components/ui/Button';
import { AsyncContent } from '@/components/common/States';
import { useApi } from '@/hooks/useApi';
import { useToast } from '@/context/ToastContext';
import { formatDate, formatMoney } from '@/utils/format';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const NAVY = '#1B2E4B';
const ORANGE = '#F97316';
const EMERALD = '#059669';
const AMBER = '#D97706';
const SLATE = '#94a3b8';
const BLUE = '#3B82F6';
const RED = '#DC2626';
const tick = { fontSize: 10, fill: '#94a3b8' };

const Tip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-100 rounded-lg shadow-lg px-3 py-2">
      {label && <p className="text-xs font-semibold text-navy mb-1">{label}</p>}
      {payload.map((e: any, i: number) => <p key={i} className="text-xs" style={{ color: e.color || NAVY }}>{e.name}: <strong>{e.value}</strong></p>)}
    </div>
  );
};

const Card = ({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) => (
  <div className={`bg-white rounded-xl border border-slate-100 shadow-sm p-6 ${className}`}>
    <h2 className="font-semibold text-navy font-display text-sm mb-4">{title}</h2>
    {children}
  </div>
);

const ico = (stroke: string, d: React.ReactNode) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" aria-hidden>{d}</svg>;

function Trend({ title, data, kind }: { title: string; data: TrendPoint[]; kind: 'line' | 'bar' }) {
  return (
    <Card title={title}>
      {data.length === 0 ? <p className="text-sm text-slate-400 py-10 text-center">No data yet.</p> : (
        <ResponsiveContainer width="100%" height={200}>
          {kind === 'line' ? (
            <LineChart data={data} margin={{ top: 4, right: 4, bottom: 4, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="label" tick={tick} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={tick} axisLine={false} tickLine={false} />
              <Tooltip content={<Tip />} /><Legend wrapperStyle={{ fontSize: '11px' }} />
              <Line type="monotone" dataKey="views" name="Page views" stroke={NAVY} strokeWidth={2} dot={{ r: 2 }} />
              <Line type="monotone" dataKey="visitors" name="Visitors" stroke={ORANGE} strokeWidth={2} dot={{ r: 2 }} />
            </LineChart>
          ) : (
            <BarChart data={data} margin={{ top: 4, right: 4, bottom: 4, left: -20 }}>
              <XAxis dataKey="label" tick={tick} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={tick} axisLine={false} tickLine={false} />
              <Tooltip content={<Tip />} /><Legend wrapperStyle={{ fontSize: '11px' }} />
              <Bar dataKey="views" name="Page views" fill={NAVY} radius={[4, 4, 0, 0]} />
              <Bar dataKey="visitors" name="Visitors" fill={ORANGE} radius={[4, 4, 0, 0]} />
            </BarChart>
          )}
        </ResponsiveContainer>
      )}
    </Card>
  );
}

function Website() {
  const { data, loading, error, reload } = useApi((s) => reportApi.website(s), []);
  const maxViews = Math.max(1, ...(data?.topPages.map((p) => p.views) ?? [1]));
  return (
    <AsyncContent loading={loading} error={error} onRetry={reload} hasData={!!data} isEmpty={false} empty={null} loadingMessage="Loading website analytics…">
      {data && (
        <>
          <div className="bg-navy-50 border border-navy-100 rounded-xl px-4 py-3 mb-6 text-sm text-navy">
            Visitor tracking started <strong>{data.trackingStart ? formatDate(data.trackingStart) : 'when the first visit is recorded'}</strong>. Earlier history does not exist and is not estimated.
            Days, weeks (Mon–Sun) and months use the <strong>{data.timezone}</strong> timezone. Dashboards, bots and “Do Not Track” visitors are excluded.
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
            <StatCard label="Total Page Views" value={data.totals.pageViews.toLocaleString()} iconBg="bg-navy-50" icon={ico(NAVY, <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>)} />
            <StatCard label="Unique Visitors" value={data.totals.uniqueVisitors.toLocaleString()} subtitle="Anonymous browsers" iconBg="bg-purple-50" icon={ico('#7C3AED', <><circle cx="12" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /></>)} />
            <StatCard label="Visitors Today" value={data.today.visitors.toLocaleString()} subtitle={`${data.today.views} views`} iconBg="bg-emerald-50" icon={ico(EMERALD, <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />)} />
            <StatCard label="Visitors This Week" value={data.thisWeek.visitors.toLocaleString()} subtitle={`${data.thisWeek.views} views since ${data.thisWeek.since}`} iconBg="bg-orange-50" icon={ico(ORANGE, <><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="3" y1="10" x2="21" y2="10" /></>)} />
            <StatCard label="Visitors This Month" value={data.thisMonth.visitors.toLocaleString()} subtitle={`${data.thisMonth.views} views`} iconBg="bg-blue-50" icon={ico(BLUE, <><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="3" y1="10" x2="21" y2="10" /></>)} />
          </div>
          {data.totals.pageViews === 0 && <p className="text-sm text-slate-500 mb-6">No visits recorded yet. Charts will fill in as visitors browse the public site.</p>}
          <div className="grid lg:grid-cols-2 gap-6 mb-6">
            <Trend title="Daily (last 30 days)" data={data.daily} kind="line" />
            <Trend title="Weekly (last 12 weeks)" data={data.weekly} kind="bar" />
          </div>
          <div className="grid lg:grid-cols-2 gap-6">
            <Trend title="Monthly (last 12 months)" data={data.monthly} kind="bar" />
            <Card title="Most Visited Pages">
              {data.topPages.length === 0 ? <p className="text-sm text-slate-400 py-10 text-center">No page views yet.</p> : (
                <ol className="flex flex-col gap-3">
                  {data.topPages.map((p) => (
                    <li key={p.path}>
                      <div className="flex justify-between text-xs mb-1"><span className="font-mono text-slate-600">{p.path}</span><strong className="text-navy">{p.views.toLocaleString()}</strong></div>
                      <div className="h-1.5 bg-slate-100 rounded-full"><div className="h-1.5 rounded-full bg-orange" style={{ width: `${(p.views / maxViews) * 100}%` }} /></div>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          </div>
        </>
      )}
    </AsyncContent>
  );
}

const donut = (obj: Record<string, number>, colors: Record<string, string>) =>
  Object.entries(obj).filter(([, v]) => v > 0).map(([name, value]) => ({ name, value, color: colors[name] ?? SLATE }));

function Donut({ title, data, total }: { title: string; data: { name: string; value: number; color: string }[]; total: number }) {
  return (
    <Card title={title}>
      {total === 0 ? <p className="text-sm text-slate-400 py-10 text-center">No records yet.</p> : (
        <div className="flex items-center gap-4">
          <ResponsiveContainer width="55%" height={170}>
            <PieChart><Pie data={data} innerRadius={42} outerRadius={70} paddingAngle={3} dataKey="value">{data.map((d, i) => <Cell key={i} fill={d.color} />)}</Pie><Tooltip content={<Tip />} /></PieChart>
          </ResponsiveContainer>
          <div className="flex flex-col gap-2">
            {data.map((d) => (
              <div key={d.name} className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} /><span className="text-xs text-slate-600 capitalize">{d.name}</span><strong className="text-xs text-navy ml-auto pl-3">{d.value}</strong></div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

function Business({ range }: { range: DateRange }) {
  const { data, loading, error, reload } = useApi((s) => reportApi.business(range, s), [range.from, range.to]);
  return (
    <AsyncContent loading={loading} error={error} onRetry={reload} hasData={!!data} isEmpty={false} empty={null} loadingMessage="Loading business report…">
      {data && (
        <>
          {(data.range.from || data.range.to) && (
            <div className="bg-navy-50 border border-navy-100 rounded-xl px-4 py-3 mb-6 text-sm text-navy">
              Showing records created {data.range.from ? `from ${data.range.from}` : ''} {data.range.to ? `to ${data.range.to}` : ''} (sales by completion date). All amounts are in Indian Rupees (₹).
            </div>
          )}

          <h2 className="font-semibold text-navy font-display mb-3">Sales (verified completed transactions only)</h2>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <StatCard label="Completed Sales" value={data.deals.completedCount} subtitle="Admin-verified only" iconBg="bg-emerald-50" icon={ico(EMERALD, <><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></>)} />
            <StatCard label="Recorded Sales Value" value={formatMoney(data.deals.completedValueInr)} iconBg="bg-orange-50" icon={ico(ORANGE, <><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></>)} />
            <StatCard label="Avg. Sale Price" value={formatMoney(data.deals.averageSalePriceInr)} iconBg="bg-navy-50" icon={ico(NAVY, <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />)} />
            <StatCard label="Avg. Days to Close" value={data.deals.completedCount ? data.deals.averageDaysToComplete : '—'} subtitle="Deal opened → completed" iconBg="bg-blue-50" icon={ico(BLUE, <><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></>)} />
            <StatCard label="Requirement → Deal" value={`${data.deals.requirementToDealRate}%`} subtitle={`${data.deals.total} deals / ${data.requirements.total} requirements`} iconBg="bg-purple-50" icon={ico('#7C3AED', <path d="M9 11l3 3L22 4" />)} />
          </div>

          <h2 className="font-semibold text-navy font-display mb-3">Properties (Nashik houses &amp; apartments)</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <StatCard label="Total Properties" value={data.properties.total} iconBg="bg-navy-50" icon={ico(NAVY, <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />)} />
            <StatCard label="Houses" value={data.properties.house} iconBg="bg-emerald-50" icon={ico(EMERALD, <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />)} />
            <StatCard label="Apartments" value={data.properties.apartment} iconBg="bg-blue-50" icon={ico(BLUE, <rect x="4" y="3" width="16" height="18" rx="2" />)} />
            <StatCard label="Available Now" value={data.properties.available} subtitle="Approved &amp; available" iconBg="bg-orange-50" icon={ico(ORANGE, <polyline points="20 6 9 17 4 12" />)} />
            <StatCard label="Pending Approval" value={data.properties.pending} iconBg="bg-amber-50" icon={ico(AMBER, <circle cx="12" cy="12" r="10" />)} />
            <StatCard label="Approved" value={data.properties.approved} iconBg="bg-emerald-50" icon={ico(EMERALD, <polyline points="20 6 9 17 4 12" />)} />
            <StatCard label="Rejected" value={data.properties.rejected} iconBg="bg-red-50" icon={ico(RED, <line x1="18" y1="6" x2="6" y2="18" />)} />
            <StatCard label="Sold" value={data.properties.sold} iconBg="bg-slate-100" icon={ico(NAVY, <polyline points="20 6 9 17 4 12" />)} />
          </div>
          {data.properties.outsideScope > 0 && (
            <p className="text-xs text-slate-500 mb-6">{data.properties.outsideScope} older record(s) outside Nashik / houses &amp; apartments are kept in the database but not counted above or shown publicly.</p>
          )}

          <div className="grid lg:grid-cols-2 gap-6 mb-6 mt-6">
            <Card title="Properties by Nashik Locality">
              {data.properties.byLocality.length === 0 ? <p className="text-sm text-slate-400 py-10 text-center">No properties with a locality yet.</p> : (
                <ResponsiveContainer width="100%" height={Math.max(160, data.properties.byLocality.length * 28)}>
                  <BarChart data={data.properties.byLocality} layout="vertical" margin={{ top: 4, right: 12, bottom: 4, left: 40 }}>
                    <XAxis type="number" allowDecimals={false} tick={tick} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="locality" tick={tick} axisLine={false} tickLine={false} width={110} />
                    <Tooltip content={<Tip />} />
                    <Bar dataKey="count" name="Properties" fill={NAVY} radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Card>
            <Donut title="Listing Approval" total={data.properties.total} data={donut({ approved: data.properties.approved, pending: data.properties.pending, rejected: data.properties.rejected }, { approved: EMERALD, pending: AMBER, rejected: RED })} />
          </div>

          <h2 className="font-semibold text-navy font-display mb-3">Buyer requirements &amp; deals</h2>
          <div className="grid lg:grid-cols-2 gap-6 mb-6">
            <Donut title="Requirements by Status" total={data.requirements.total} data={donut(data.requirements.status, { pending: AMBER, accepted: BLUE, rejected: RED, deal_confirmed: '#6366F1', completed: EMERALD, cancelled: SLATE })} />
            <Donut title="Deals by Status" total={data.deals.total} data={donut(data.deals.status, { pending: AMBER, negotiation: ORANGE, confirmed: BLUE, completed: EMERALD, cancelled: SLATE })} />
          </div>

          <div className="grid lg:grid-cols-2 gap-6 mb-6">
            <Card title="Completed Sales per Month (last 12 months)">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={data.deals.monthly} margin={{ top: 4, right: 4, bottom: 4, left: -20 }}>
                  <XAxis dataKey="month" tick={tick} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={tick} axisLine={false} tickLine={false} />
                  <Tooltip content={<Tip />} />
                  <Bar dataKey="sales" name="Sales" fill={EMERALD} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
              <p className="text-xs text-slate-400 mt-2">Value: {formatMoney(data.deals.monthly.reduce((s, m) => s + m.valueInr, 0))} over these months.</p>
            </Card>
            <Donut title="Viewings by Status" total={data.viewings.total} data={donut(data.viewings.status, { requested: AMBER, scheduled: BLUE, completed: EMERALD, cancelled: SLATE })} />
          </div>

          <Card title="Owner Report">
            {data.owners.length === 0 ? <p className="text-sm text-slate-400 py-8 text-center">No owner activity in this period.</p> : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="text-xs text-slate-500 text-left">
                    <th className="pb-2 font-semibold">Owner / Agent</th><th className="pb-2 font-semibold text-right">Properties</th><th className="pb-2 font-semibold text-right">Requirements</th>
                    <th className="pb-2 font-semibold text-right">Accepted</th><th className="pb-2 font-semibold text-right">Rejected</th><th className="pb-2 font-semibold text-right">Completed sales</th><th className="pb-2 font-semibold text-right">Sales value</th>
                  </tr></thead>
                  <tbody>{data.owners.map((o) => (
                    <tr key={o.ownerId} className="border-t border-slate-50">
                      <td className="py-2 text-navy font-medium">{o.name}</td><td className="py-2 text-right">{o.properties}</td><td className="py-2 text-right">{o.received}</td>
                      <td className="py-2 text-right">{o.accepted}</td><td className="py-2 text-right">{o.rejected}</td><td className="py-2 text-right">{o.completedSales}</td><td className="py-2 text-right">{formatMoney(o.salesValueInr)}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            )}
          </Card>
          <p className="text-xs text-slate-400 mt-4">Accepted or confirmed requirements are never counted as sales. Months use the {data.timezone} timezone. Amounts are in ₹ (INR).</p>
        </>
      )}
    </AsyncContent>
  );
}

const EXPORTS: { type: ExportType; label: string }[] = [
  { type: 'website', label: 'Website views' },
  { type: 'properties', label: 'Properties' },
  { type: 'requirements', label: 'Requirements' },
  { type: 'viewings', label: 'Viewings' },
  { type: 'deals', label: 'Deals' },
  { type: 'owners', label: 'Owners' },
];

export default function AdminReports() {
  const toast = useToast();
  const [tab, setTab] = useState<'website' | 'business'>('website');
  const [exporting, setExporting] = useState<ExportType | null>(null);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const range: DateRange = { from: from || undefined, to: to || undefined };
  const badRange = !!from && !!to && from > to;

  const exportCsv = async (type: ExportType) => {
    setExporting(type);
    try {
      await reportApi.exportCsv(type, range);
      toast.success('Export downloaded.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setExporting(null);
    }
  };

  return (
    <DashboardLayout variant="admin" maxWidth="max-w-7xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-navy font-display">Reports &amp; Analytics</h1>
        <p className="text-sm text-slate-500 mt-1">Live figures from your database. Nothing here is sample data. Amounts are in Indian Rupees (₹).</p>
      </div>

      <div className="flex flex-wrap items-end gap-3 mb-4">
        <div>
          <label className="text-xs font-medium text-slate-500 block mb-1" htmlFor="rep-from">From</label>
          <input id="rep-from" type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white" />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 block mb-1" htmlFor="rep-to">To</label>
          <input id="rep-to" type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white" />
        </div>
        {(from || to) && <Button size="sm" variant="ghost" onClick={() => { setFrom(''); setTo(''); }}>Clear dates</Button>}
        {badRange && <span className="text-xs text-red-600">“From” must be before “To”.</span>}
        <span className="text-xs text-slate-400 pb-2">Applies to Business Reports and exports.</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 mb-6">
        <div role="tablist" className="flex gap-1">
          {([['website', 'Website Analytics'], ['business', 'Business Reports']] as const).map(([id, label]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${tab === id ? 'border-orange text-navy' : 'border-transparent text-slate-500 hover:text-navy'}`}>{label}</button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 pb-2">
          <span className="text-xs text-slate-500">Export CSV:</span>
          {EXPORTS.map((x) => <Button key={x.type} size="sm" variant="outline" loading={exporting === x.type} disabled={!!exporting || badRange} onClick={() => void exportCsv(x.type)}>{x.label}</Button>)}
        </div>
      </div>

      {tab === 'website' ? <Website /> : badRange ? <p className="text-sm text-slate-500">Fix the date range to see the report.</p> : <Business range={range} />}
    </DashboardLayout>
  );
}
