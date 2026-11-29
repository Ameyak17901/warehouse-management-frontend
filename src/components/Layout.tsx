import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bot,
  Grid3X3,
  LogOut,
  Menu,
  Users,
  Warehouse,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!user) return null;

  const canViewAuditor = user.role === 'AUDITOR' || user.role === 'ADMIN';
  const canViewAdmin = user.role === 'ADMIN';

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-slate-900 text-white'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2.5 font-semibold text-slate-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
              <Warehouse className="h-5 w-5" />
            </span>
            <span className="text-base sm:text-lg">WMS 5×5</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            <NavLink to="/" end className={navLinkClass}>
              <Grid3X3 className="h-4 w-4" />
              Warehouse Map
            </NavLink>
            <NavLink to="/shuttle" className={navLinkClass}>
              <Bot className="h-4 w-4" />
              Shuttle Status
            </NavLink>
            {canViewAuditor && (
              <NavLink to="/auditor" className={navLinkClass}>
                <BarChart3 className="h-4 w-4" />
                Auditor Dashboard
              </NavLink>
            )}
            {canViewAdmin && (
              <NavLink to="/admin/users" className={navLinkClass}>
                <Users className="h-4 w-4" />
                User Management
              </NavLink>
            )}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <div className="text-sm font-medium text-slate-900" data-testid="current-username">
                {user.username}
              </div>
              <span
                className="inline-block rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-slate-700"
                data-testid="current-role"
              >
                {user.role}
              </span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>

          <button
            type="button"
            className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2">
            <NavLink
              to="/"
              end
              className={navLinkClass}
              onClick={() => setMobileMenuOpen(false)}
            >
              <Grid3X3 className="h-4 w-4" />
              Warehouse Map
            </NavLink>
            <NavLink
              to="/shuttle"
              className={navLinkClass}
              onClick={() => setMobileMenuOpen(false)}
            >
              <Bot className="h-4 w-4" />
              Shuttle Status
            </NavLink>
            {canViewAuditor && (
              <NavLink
                to="/auditor"
                className={navLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                <BarChart3 className="h-4 w-4" />
                Auditor Dashboard
              </NavLink>
            )}
            {canViewAdmin && (
              <NavLink
                to="/admin/users"
                className={navLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Users className="h-4 w-4" />
                User Management
              </NavLink>
            )}
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">
                {user.username} ({user.role})
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
