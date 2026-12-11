import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { adminApi } from '@/api/adminApi';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { initials } from '@/utils/format';
import { CloseIcon, MenuIcon } from '@/components/common/Icons';

const svg = (children: ReactNode) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>{children}</svg>
);
const icons = {
  dashboard: svg(<><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></>),
  home: svg(<><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></>),
  add: svg(<><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></>),
  profile: svg(<><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>),
  users: svg(<><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>),
  agents: svg(<><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /><path d="M6 21l1-4" /><path d="M18 21l-1-4" /></>),
  approvals: svg(<><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></>),
  stats: svg(<><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></>),
  logout: svg(<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></>),
  inbox: svg(<><polyline points="22 12 16 12 14 15 10 15 8 12 2 12" /><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" /></>),
  calendar: svg(<><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></>),
  deal: svg(<><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z" /></>),
  reports: svg(<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="8" y1="13" x2="16" y2="13" /><line x1="8" y1="17" x2="14" y2="17" /></>),
  site: svg(<><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z" /></>),
};

interface NavItem { to: string; label: string; icon: ReactNode; badge?: 'properties' | 'applications' }

const agentNav: NavItem[] = [
  { to: '/agent', label: 'Dashboard', icon: icons.dashboard },
  { to: '/agent/properties', label: 'My Properties', icon: icons.home },
  { to: '/agent/properties/add', label: 'Add Property', icon: icons.add },
  { to: '/agent/inquiries', label: 'Buying Requirements', icon: icons.inbox },
  { to: '/agent/viewings', label: 'Viewings', icon: icons.calendar },
  { to: '/agent/deals', label: 'Deals', icon: icons.deal },
  { to: '/agent/profile', label: 'Profile', icon: icons.profile },
];

const adminNav: NavItem[] = [
  { to: '/admin', label: 'Dashboard', icon: icons.dashboard },
  { to: '/admin/users', label: 'Users', icon: icons.users },
  { to: '/admin/agents', label: 'Agents', icon: icons.agents },
  { to: '/admin/properties', label: 'Properties', icon: icons.home },
  { to: '/admin/approvals', label: 'Property Approvals', icon: icons.approvals, badge: 'properties' },
  { to: '/admin/agent-applications', label: 'Agent Applications', icon: icons.agents, badge: 'applications' },
  { to: '/admin/inquiries', label: 'Buying Requirements', icon: icons.inbox },
  { to: '/admin/viewings', label: 'Viewings', icon: icons.calendar },
  { to: '/admin/deals', label: 'Deals', icon: icons.deal },
  { to: '/admin/statistics', label: 'Statistics', icon: icons.stats },
  { to: '/admin/reports', label: 'Reports & Analytics', icon: icons.reports },
];

function Sidebar({ variant, collapsed, onToggle, onNavigate }: {
  variant: 'agent' | 'admin'; collapsed: boolean; onToggle?: () => void; onNavigate?: () => void;
}) {
  const { user, logout } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const items = variant === 'agent' ? agentNav : adminNav;
  const root = variant === 'agent' ? '/agent' : '/admin';
  const [pending, setPending] = useState({ properties: 0, applications: 0 });

  useEffect(() => {
    if (variant !== 'admin') return;
    adminApi.pendingCount().then((r) => setPending({ properties: r.count, applications: r.applications })).catch(() => undefined);
  }, [variant, location.pathname]);

  const isActive = (to: string) => (to === root ? location.pathname === root : location.pathname.startsWith(to) && !(to === '/agent/properties' && location.pathname === '/agent/properties/add'));

  const handleLogout = async () => {
    await logout();
    toast.success('You have been signed out.');
    navigate('/');
  };

  const bg = variant === 'agent' ? 'bg-navy' : 'bg-navy-dark';
  const idle = variant === 'agent' ? 'text-white/70' : 'text-white/60';

  return (
    <aside className={`flex flex-col ${bg} text-white h-full transition-all duration-200 ${collapsed ? 'w-16' : 'w-60'}`}>
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
        <div className="w-8 h-8 bg-orange rounded-lg flex items-center justify-center shrink-0">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="white" aria-hidden><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></svg>
        </div>
        {!collapsed && <span className="font-bold text-white font-display">PropPortal</span>}
      </div>

      {!collapsed && user && (
        <div className="px-4 py-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold shrink-0">{initials(user.name)}</div>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{user.name}</p>
              <p className="text-xs text-white/60 capitalize">{user.role}</p>
            </div>
          </div>
        </div>
      )}

      <nav className="flex-1 py-4 px-2 flex flex-col gap-1 overflow-y-auto" aria-label={`${variant} navigation`}>
        {items.map((item) => (
          <Link key={item.to} to={item.to} onClick={onNavigate} title={collapsed ? item.label : undefined}
            aria-current={isActive(item.to) ? 'page' : undefined}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${isActive(item.to) ? 'bg-white/15 text-white' : `${idle} hover:bg-white/10 hover:text-white`}`}>
            <span className="shrink-0">{item.icon}</span>
            {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
            {!collapsed && item.badge && pending[item.badge] > 0 && (
              <span className="ml-auto bg-orange text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{pending[item.badge]}</span>
            )}
          </Link>
        ))}
      </nav>

      <div className="px-2 pb-4 flex flex-col gap-1">
        <Link to="/" className={`flex items-center gap-3 px-3 py-2.5 rounded-lg ${idle} hover:bg-white/10 hover:text-white transition-colors`}>
          {icons.site}{!collapsed && <span className="text-sm font-medium">View Site</span>}
        </Link>
        <button onClick={handleLogout} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg ${idle} hover:bg-white/10 hover:text-white transition-colors w-full`}>
          {icons.logout}{!collapsed && <span className="text-sm font-medium">Logout</span>}
        </button>
        {onToggle && (
          <button onClick={onToggle} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/50 hover:text-white/70 transition-colors w-full">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              {collapsed ? <path d="M9 18l6-6-6-6" /> : <path d="M15 18l-6-6 6-6" />}
            </svg>
            {!collapsed && <span className="text-xs">Collapse</span>}
          </button>
        )}
      </div>
    </aside>
  );
}

/** Shared shell for agent/admin areas: fixed sidebar on desktop, slide-over drawer on mobile. */
export function DashboardLayout({ variant, children, maxWidth = 'max-w-6xl' }: {
  variant: 'agent' | 'admin'; children: ReactNode; maxWidth?: string;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const location = useLocation();

  useEffect(() => setDrawer(false), [location.pathname]);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <div className="hidden lg:block h-full">
        <Sidebar variant={variant} collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      </div>

      {drawer && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-navy/50" onClick={() => setDrawer(false)} />
          <div className="relative h-full">
            <Sidebar variant={variant} collapsed={false} onNavigate={() => setDrawer(false)} />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden flex items-center gap-3 bg-white border-b border-slate-100 px-4 h-14 shrink-0">
          <button onClick={() => setDrawer((d) => !d)} aria-label={drawer ? 'Close menu' : 'Open menu'} className="p-2 -ml-2 text-slate-600">
            {drawer ? <CloseIcon /> : <MenuIcon />}
          </button>
          <span className="font-bold text-navy font-display">PropPortal</span>
        </header>
        <main className="flex-1 overflow-y-auto">
          <div className={`${maxWidth} mx-auto px-4 sm:px-6 py-6 sm:py-8`}>{children}</div>
        </main>
      </div>
    </div>
  );
}
