import { Link } from 'react-router';
import { agentApi } from '@/api/agentApi';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/ui/StatCard';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { AsyncContent } from '@/components/common/States';
import { PlusIcon } from '@/components/common/Icons';
import { Th } from '@/components/common/SearchInput';
import { useApi } from '@/hooks/useApi';
import { useAuth } from '@/context/AuthContext';
import { formatPrice } from '@/utils/format';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

const icon = (stroke: string, path: React.ReactNode) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" aria-hidden>{path}</svg>
);

export default function AgentDashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useApi(() => agentApi.stats());

  const stats = data && [
    { label: 'Total Properties', value: data.total, iconBg: 'bg-navy-50', change: `+${data.newThisMonth} this month`, changeType: 'up' as const,
      icon: icon('#1B2E4B', <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />) },
    { label: 'Active Listings', value: data.active, iconBg: 'bg-emerald-50', change: 'Live on the site', changeType: 'neutral' as const,
      icon: icon('#059669', <><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></>) },
    { label: 'Awaiting Approval', value: data.awaitingApproval, iconBg: 'bg-amber-50', change: data.awaitingApproval ? 'Awaiting review' : 'All reviewed', changeType: 'neutral' as const,
      icon: icon('#D97706', <><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></>) },
    { label: 'Total Value', value: formatPrice(data.totalValue), iconBg: 'bg-orange-50', change: 'Portfolio value', changeType: 'up' as const,
      icon: icon('#F97316', <><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></>) },
  ];

  return (
    <DashboardLayout variant="agent">
      <div className="flex items-center justify-between gap-3 mb-8 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-navy font-display">{greeting()}, {user?.name.split(' ')[0]} 👋</h1>
          <p className="text-slate-500 text-sm mt-1">Here's an overview of your property portfolio.</p>
        </div>
        <Link to="/agent/properties/add"><Button variant="orange" icon={<PlusIcon />}>Add Property</Button></Link>
      </div>

      <AsyncContent loading={loading} error={error} onRetry={reload} hasData={!!data} isEmpty={false} empty={null} loadingMessage="Loading dashboard…">
        {data && stats && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {stats.map((s) => <StatCard key={s.label} {...s} />)}
            </div>

            <div className="bg-white rounded-xl border border-slate-100 shadow-sm">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                <h2 className="font-semibold text-navy font-display">Recent Listings</h2>
                <Link to="/agent/properties" className="text-sm text-orange hover:text-orange-dark font-medium">View All →</Link>
              </div>
              {data.recent.length === 0 ? (
                <div className="px-6 py-12 text-center text-slate-400 text-sm">
                  You haven't added any properties yet. <Link to="/agent/properties/add" className="text-orange font-medium">Add your first listing</Link>.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b border-slate-100 bg-slate-50"><Th>Property</Th><Th>Type</Th><Th>Price</Th><Th>Status</Th></tr></thead>
                    <tbody>
                      {data.recent.map((p) => (
                        <tr key={p.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <img src={p.image} alt="" className="w-10 h-10 rounded-lg object-cover bg-slate-100 shrink-0" />
                              <div>
                                <div className="font-medium text-navy line-clamp-1">{p.title}</div>
                                <div className="text-xs text-slate-400">{p.city}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4 capitalize text-slate-600">{p.type}</td>
                          <td className="px-4 py-4 font-semibold text-navy">{formatPrice(p.price)}</td>
                          <td className="px-4 py-4"><StatusBadge status={p.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </AsyncContent>
    </DashboardLayout>
  );
}
