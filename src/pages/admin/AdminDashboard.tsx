import { Link } from 'react-router';
import { adminApi } from '@/api/adminApi';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/ui/StatCard';
import { StatusBadge, Badge } from '@/components/ui/Badge';
import { AsyncContent } from '@/components/common/States';
import { useApi } from '@/hooks/useApi';
import { formatPrice, initials } from '@/utils/format';

const icon = (stroke: string, path: React.ReactNode) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" aria-hidden>{path}</svg>
);

export default function AdminDashboard() {
  const { data, loading, error, reload } = useApi(() => adminApi.dashboard());
  const c = data?.counts;

  const stats = c && [
    { label: 'Total Users', value: c.users, iconBg: 'bg-navy-50', change: `+${c.newUsersThisWeek} this week`, changeType: 'up' as const,
      icon: icon('#1B2E4B', <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>) },
    { label: 'Total Agents', value: c.agents, iconBg: 'bg-purple-50', change: `${c.activeAgents} active agents`, changeType: 'neutral' as const,
      icon: icon('#7C3AED', <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>) },
    { label: 'Total Properties', value: c.properties, iconBg: 'bg-emerald-50', change: `+${c.newPropertiesThisMonth} this month`, changeType: 'up' as const,
      icon: icon('#059669', <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />) },
    { label: 'Pending Approvals', value: c.pending, iconBg: 'bg-orange-50', change: c.pending > 0 ? 'Needs review' : 'All reviewed', changeType: c.pending > 0 ? 'down' as const : 'neutral' as const,
      icon: icon('#F97316', <><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></>) },
  ];

  const ops = c && [
    { label: 'Agent Applications', value: c.pendingApplications, to: '/admin/agent-applications', iconBg: 'bg-purple-50', subtitle: 'Pending review', icon: icon('#7C3AED', <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>) },
    { label: 'Open Requirements', value: c.openInquiries, to: '/admin/inquiries', iconBg: 'bg-blue-50', subtitle: 'Pending, accepted or confirmed', icon: icon('#3B82F6', <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />) },
    { label: 'Active Viewings', value: c.upcomingViewings, to: '/admin/viewings', iconBg: 'bg-orange-50', subtitle: 'Requested or scheduled', icon: icon('#F97316', <><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="3" y1="10" x2="21" y2="10" /></>) },
    { label: 'Active Deals', value: c.activeDeals, to: '/admin/deals', iconBg: 'bg-navy-50', subtitle: 'Pending to confirmed', icon: icon('#1B2E4B', <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />) },
    { label: 'Completed Sales', value: c.completedSales, to: '/admin/reports', iconBg: 'bg-emerald-50', subtitle: 'Admin-verified', icon: icon('#059669', <><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></>) },
  ];

  return (
    <DashboardLayout variant="admin">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-navy font-display">Admin Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Full platform overview as of today.</p>
      </div>

      <AsyncContent loading={loading} error={error} onRetry={reload} hasData={!!data} isEmpty={false} empty={null} loadingMessage="Loading dashboard…">
        {data && stats && ops && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {stats.map((s) => <StatCard key={s.label} {...s} />)}
            </div>

            <h2 className="font-semibold text-navy font-display mb-3">Operations</h2>
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
              {ops.map((o) => (
                <Link key={o.label} to={o.to} className="block"><StatCard label={o.label} value={o.value} iconBg={o.iconBg} icon={o.icon} subtitle={o.subtitle} /></Link>
              ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                  <h2 className="font-semibold text-navy font-display">Recent Users</h2>
                  <Link to="/admin/users" className="text-sm text-orange hover:text-orange-dark font-medium">View All →</Link>
                </div>
                {data.recentUsers.length === 0 ? (
                  <div className="px-6 py-10 text-center text-slate-400 text-sm">No users yet.</div>
                ) : (
                  <div className="divide-y divide-slate-50">
                    {data.recentUsers.map((u) => (
                      <div key={u.id} className="flex items-center justify-between gap-3 px-6 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-navy-50 flex items-center justify-center text-xs font-bold text-navy shrink-0">{initials(u.name)}</div>
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-navy truncate">{u.name}</div>
                            <div className="text-xs text-slate-400 truncate">{u.email}</div>
                          </div>
                        </div>
                        <Badge variant={u.status === 'active' ? 'success' : 'error'}>{u.status}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-xl border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                  <h2 className="font-semibold text-navy font-display">Pending Approvals</h2>
                  <Link to="/admin/approvals" className="text-sm text-orange hover:text-orange-dark font-medium">Review →</Link>
                </div>
                {data.pendingApprovals.length === 0 ? (
                  <div className="px-6 py-10 text-center text-slate-400 text-sm">All properties approved ✓</div>
                ) : (
                  <div className="divide-y divide-slate-50">
                    {data.pendingApprovals.map((p) => (
                      <div key={p.id} className="flex items-center gap-3 px-6 py-3">
                        <img src={p.image} alt="" className="w-10 h-10 rounded-lg object-cover bg-slate-100 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-navy truncate">{p.title}</div>
                          <div className="text-xs text-slate-400">{p.agent.name} · {formatPrice(p.price)}</div>
                        </div>
                        <StatusBadge status="pending" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </AsyncContent>
    </DashboardLayout>
  );
}
