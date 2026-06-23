import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Receipt, Target, PiggyBank, BarChart3,
  HandCoins, Shield, LogOut, User
} from 'lucide-react';
import { useAuthStore } from '../stores/authStore';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/expenses', icon: Receipt, label: 'Expenses' },
  { to: '/budgets', icon: PiggyBank, label: 'Budgets' },
  { to: '/goals', icon: Target, label: 'Goals' },
  { to: '/debts', icon: HandCoins, label: 'Debts' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
];

export function Layout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--color-bg)' }}>
      {/* Sidebar — desktop */}
      <aside className="hidden md:flex flex-col w-60 fixed left-0 top-0 bottom-0 z-40"
        style={{ background: 'var(--color-surface)', borderRight: '1px solid var(--color-border)' }}>
        
        {/* Logo */}
        <div className="p-5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #7c6cff, #ff6c8a)' }}>
            <Shield size={18} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-bold font-display" style={{ color: 'var(--color-text)' }}>Pocket</p>
            <p className="text-xs font-bold font-display" style={{ color: 'var(--color-accent)' }}>Guardian</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-2 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive ? 'text-white' : ''
                }`
              }
              style={({ isActive }) => ({
                background: isActive ? 'var(--color-accent)' : 'transparent',
                color: isActive ? 'white' : 'var(--color-text-muted)',
              })}
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User section */}
        <div className="p-3 border-t" style={{ borderColor: 'var(--color-border)' }}>
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: 'var(--color-surface-2)' }}>
              <User size={15} style={{ color: 'var(--color-text-muted)' }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate" style={{ color: 'var(--color-text)' }}>{user?.name}</p>
              <p className="text-xs truncate" style={{ color: 'var(--color-text-muted)' }}>{user?.email}</p>
            </div>
            <button onClick={handleLogout} className="p-1.5 rounded-lg transition-colors hover:bg-red-500/10">
              <LogOut size={14} style={{ color: 'var(--color-text-muted)' }} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 md:ml-60 pb-20 md:pb-0">
        <Outlet />
      </main>

      {/* Bottom nav — mobile */}
      <nav className="fixed bottom-0 left-0 right-0 md:hidden z-50 px-2 pb-safe"
        style={{ background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)' }}>
        <div className="flex items-center justify-around py-2">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to}
              className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all"
              style={({ isActive }) => ({
                color: isActive ? 'var(--color-accent)' : 'var(--color-text-muted)',
              })}
            >
              {({ isActive }) => (
                <>
                  <Icon size={20} />
                  <span className="text-[10px] font-medium">{label}</span>
                  {isActive && (
                    <motion.div layoutId="nav-indicator"
                      className="absolute bottom-0 w-1 h-1 rounded-full"
                      style={{ background: 'var(--color-accent)' }} />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
