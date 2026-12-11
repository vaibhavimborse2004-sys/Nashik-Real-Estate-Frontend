import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '@/context/AuthContext';
import { useFavorites } from '@/context/FavoritesContext';
import { useToast } from '@/context/ToastContext';
import { HeartIcon, CloseIcon, MenuIcon } from '@/components/common/Icons';
import { homeForRole, initials } from '@/utils/format';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Properties', to: '/properties' },
  { label: 'About', to: '/about' },
];

export function Navbar() {
  const { user, logout } = useAuth();
  const { ids } = useFavorites();
  const toast = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (to: string) => (to === '/' ? location.pathname === '/' : location.pathname.startsWith(to));

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    await logout();
    toast.success('You have been signed out.');
    navigate('/');
  };

  const dashboardLabel = user?.role === 'admin' ? 'Admin Dashboard' : user?.role === 'agent' ? 'Agent Dashboard' : null;

  return (
    <nav className="bg-white border-b border-slate-100 sticky top-0 z-40 shadow-sm" aria-label="Main">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-navy rounded-lg flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="white" aria-hidden>
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" fill="none" stroke="white" strokeWidth="2" />
              </svg>
            </div>
            <span className="font-bold text-navy text-lg font-display">PropPortal</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link key={link.to} to={link.to} aria-current={isActive(link.to) ? 'page' : undefined}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isActive(link.to) ? 'text-navy bg-navy-50' : 'text-slate-600 hover:text-navy hover:bg-slate-50'}`}>
                {link.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <Link to="/favorites" aria-label={`Favorites (${ids.length})`} className="relative p-2 text-slate-500 hover:text-orange transition-colors">
              <HeartIcon size={20} />
              {ids.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-orange text-white text-[10px] rounded-full flex items-center justify-center font-bold">{ids.length}</span>
              )}
            </Link>

            {user ? (
              <div className="relative">
                <button onClick={() => setMenuOpen((o) => !o)} aria-haspopup="menu" aria-expanded={menuOpen}
                  className="flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-lg border border-slate-200 hover:border-navy/30 transition-colors text-sm">
                  <span className="w-7 h-7 rounded-full bg-navy text-white text-xs font-bold flex items-center justify-center">{initials(user.name)}</span>
                  <span className="font-medium text-slate-700 max-w-32 truncate">{user.name}</span>
                </button>
                {menuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                    <div role="menu" className="absolute right-0 mt-2 w-52 bg-white rounded-xl border border-slate-100 shadow-xl z-20 overflow-hidden">
                      <div className="px-3 py-2.5 border-b border-slate-100">
                        <p className="text-sm font-semibold text-navy truncate">{user.name}</p>
                        <p className="text-xs text-slate-400 truncate">{user.email}</p>
                      </div>
                      {dashboardLabel && (
                        <Link role="menuitem" to={homeForRole(user.role)} onClick={() => setMenuOpen(false)} className="block px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50">{dashboardLabel}</Link>
                      )}
                      <Link role="menuitem" to="/favorites" onClick={() => setMenuOpen(false)} className="block px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50">Saved Properties</Link>
                      {user.role !== 'admin' && <Link role="menuitem" to="/account" onClick={() => setMenuOpen(false)} className="block px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50">My Account</Link>}
                      <button role="menuitem" onClick={handleLogout} className="w-full text-left px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 border-t border-slate-100">Logout</button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-navy px-3 py-2 transition-colors">Login</Link>
                <Link to="/register" className="text-sm font-semibold bg-navy text-white px-4 py-2 rounded-lg hover:bg-navy-light transition-colors">Register</Link>
              </>
            )}
          </div>

          <button className="md:hidden p-2 text-slate-600" onClick={() => setMobileOpen(!mobileOpen)} aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen}>
            {mobileOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 px-4 py-4 flex flex-col gap-1">
          {navLinks.map((link) => (
            <Link key={link.to} to={link.to} onClick={() => setMobileOpen(false)}
              className={`px-4 py-2.5 rounded-lg text-sm font-medium ${isActive(link.to) ? 'text-navy bg-navy-50' : 'text-slate-600'}`}>
              {link.label}
            </Link>
          ))}
          <Link to="/favorites" onClick={() => setMobileOpen(false)} className="px-4 py-2.5 rounded-lg text-sm font-medium text-slate-600">Favorites ({ids.length})</Link>
          {user && user.role !== 'admin' && <Link to="/account" onClick={() => setMobileOpen(false)} className="px-4 py-2.5 rounded-lg text-sm font-medium text-slate-600">My Account</Link>}
          {user && dashboardLabel && (
            <Link to={homeForRole(user.role)} onClick={() => setMobileOpen(false)} className="px-4 py-2.5 rounded-lg text-sm font-medium text-slate-600">{dashboardLabel}</Link>
          )}
          <div className="border-t border-slate-100 pt-3 mt-2 flex gap-2">
            {user ? (
              <button onClick={handleLogout} className="flex-1 text-center py-2 rounded-lg text-sm text-red-600 border border-red-200">Logout ({user.name.split(' ')[0]})</button>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2 rounded-lg text-sm text-slate-700 border border-slate-200">Login</Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2 rounded-lg text-sm font-semibold bg-navy text-white">Register</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
