import React from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Database,
  FlaskConical,
  GitBranch,
  Rocket,
  PanelLeftClose,
  LogOut,
  Sun,
  Moon,
  Settings,
} from 'lucide-react';
import { useAuthStore } from '../store/auth';
import { useThemeStore } from '../store/theme';

/* ── Constants ── */
const EXPANDED_W = 264;
const COLLAPSED_W = 76;
const SIDEBAR_EASE = 'cubic-bezier(0.0, 0.0, 0.2, 1)';
const SIDEBAR_DURATION = '0.2s';

/* ── Circular Progress Ring ── */
const CircularProgress = ({ value, size = 40, strokeWidth = 3 }: { value: number; size?: number; strokeWidth?: number }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={radius} fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth={strokeWidth} />
      <circle
        cx={size / 2} cy={size / 2} r={radius} fill="transparent"
        stroke="url(#progressGradient)" strokeWidth={strokeWidth} strokeLinecap="round"
        strokeDasharray={circumference} strokeDashoffset={offset}
        style={{ filter: 'drop-shadow(0 0 6px rgba(249,115,22,0.4))', transition: 'stroke-dashoffset 1.5s ease-out' }}
      />
      <defs>
        <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#fbbf24" />
        </linearGradient>
      </defs>
    </svg>
  );
};

/* ── Nav Item ── */
const NavItem = ({
  icon: Icon, label, active = false, onClick, collapsed, badge,
}: {
  icon: React.ElementType; label: string; active?: boolean; onClick?: () => void; collapsed?: boolean; badge?: boolean;
}) => (
  <div
    onClick={onClick}
    className={`group relative flex items-center gap-3 ${collapsed ? 'justify-center px-3' : 'px-4'} py-3 rounded-2xl cursor-pointer transition-colors duration-200 ${active
        ? 'bg-gradient-to-r from-orange-500/15 via-orange-500/8 to-transparent shadow-sm shadow-orange-500/5'
        : 'hover:bg-[var(--table-row-hover)]'
      }`}
    style={{ color: active ? 'var(--text-primary)' : 'var(--text-muted)' }}
  >
    {active && (
      <motion.div
        layoutId="activeIndicator"
        className="absolute left-0 w-[3px] h-6 bg-gradient-to-b from-orange-400 to-orange-600 rounded-r-full"
        style={{ boxShadow: '0 0 14px rgba(249,115,22,0.5)' }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      />
    )}
    <div className={`relative shrink-0 ${active ? 'text-orange-400' : ''} transition-colors`}>
      <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2.2 : 1.7} />
      {active && <div className="absolute inset-0 blur-lg bg-orange-500/25 -z-10 rounded-full scale-150" />}
    </div>
    <span
      className="font-medium text-[13px] tracking-tight whitespace-nowrap overflow-hidden"
      style={{ width: collapsed ? 0 : 'auto', opacity: collapsed ? 0 : 1, transition: `width ${SIDEBAR_DURATION} ${SIDEBAR_EASE}, opacity ${SIDEBAR_DURATION} ease` }}
    >
      {label}
    </span>
    {badge && !collapsed && (
      <div className="ml-auto w-2 h-2 bg-orange-500 rounded-full shadow-[0_0_8px_rgba(249,115,22,0.5)] animate-pulse" />
    )}
    {collapsed && (
      <div
        className="absolute left-full ml-4 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none z-[60] shadow-2xl"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border-default)', color: 'var(--text-primary)' }}
      >
        {label}
        <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 rotate-45" style={{ background: 'var(--bg-card)', borderLeft: '1px solid var(--border-default)', borderBottom: '1px solid var(--border-default)' }} />
      </div>
    )}
  </div>
);

/* ── Sidebar ── */
interface SidebarProps {
  currentView: 'intelligence' | 'featureStore' | 'modelLab' | 'settings';
  onViewChange: (view: 'intelligence' | 'featureStore' | 'modelLab' | 'settings') => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange, collapsed, onToggleCollapse }) => {
  const { signOut, user, isAdmin } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();

  return (
    <aside
      style={{
        width: collapsed ? COLLAPSED_W : EXPANDED_W,
        paddingLeft: collapsed ? 12 : 22,
        paddingRight: collapsed ? 12 : 22,
        paddingTop: 24,
        paddingBottom: 16,
        borderTopRightRadius: 24,
        borderBottomRightRadius: 24,
        transition: `width ${SIDEBAR_DURATION} ${SIDEBAR_EASE}, padding ${SIDEBAR_DURATION} ${SIDEBAR_EASE}`,
        contain: 'layout style paint',
        background: 'var(--bg-sidebar)',
        borderRight: '1px solid var(--border-default)',
      }}
      className="h-screen fixed left-0 top-0 flex flex-col z-50 shadow-2xl shadow-black/20 overflow-hidden theme-transition"
    >
      {/* Logo + Branding */}
      <div
        className={`flex items-center gap-3 ${collapsed ? 'justify-center' : 'px-1'} mb-6 cursor-pointer`}
        onClick={() => onViewChange('intelligence')}
      >
        <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-500/20 shrink-0">
          <span className="text-sm font-extrabold text-white font-[Plus_Jakarta_Sans,sans-serif] select-none">M</span>
        </div>
        <div
          className="overflow-hidden whitespace-nowrap"
          style={{ opacity: collapsed ? 0 : 1, transition: `opacity ${SIDEBAR_DURATION} ease` }}
        >
          <h1 className="text-[15px] font-extrabold tracking-tighter font-[Plus_Jakarta_Sans,sans-serif] leading-tight" style={{ color: 'var(--text-primary)' }}>
            MiOps
          </h1>
          <p className="text-[8px] uppercase tracking-[0.18em] text-orange-400/60 font-bold">
            Intelligence
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex flex-col gap-1 flex-1 overflow-hidden">
        <p
          className="text-[10px] uppercase tracking-widest font-semibold px-4 mb-2 whitespace-nowrap"
          style={{ color: 'var(--text-faint)', opacity: collapsed ? 0 : 1, transition: `opacity ${SIDEBAR_DURATION} ease` }}
        >
          Workspace
        </p>
        <NavItem active={currentView === 'intelligence'} onClick={() => onViewChange('intelligence')} label="Intelligence" icon={LayoutDashboard} collapsed={collapsed} />
        <NavItem active={currentView === 'featureStore'} onClick={() => onViewChange('featureStore')} label="Feature Store" icon={Database} collapsed={collapsed} />
        <NavItem active={currentView === 'modelLab'} onClick={() => onViewChange('modelLab')} label="Model Lab" icon={FlaskConical} collapsed={collapsed} />

        {/* Section divider */}
        <div className="my-4 mx-3">
          <div className="h-px" style={{ background: 'linear-gradient(to right, transparent, var(--border-default), transparent)' }} />
        </div>

        <p
          className="text-[10px] uppercase tracking-widest font-semibold px-4 mb-2 whitespace-nowrap"
          style={{ color: 'var(--text-faint)', opacity: collapsed ? 0 : 1, transition: `opacity ${SIDEBAR_DURATION} ease` }}
        >
          Platform
        </p>
        <NavItem label="Pipelines" icon={GitBranch} collapsed={collapsed} />
        <NavItem label="Deployment" icon={Rocket} collapsed={collapsed} />
        {isAdmin() && (
          <NavItem
            active={currentView === 'settings'}
            onClick={() => onViewChange('settings')}
            label="Settings"
            icon={Settings}
            collapsed={collapsed}
          />
        )}
      </div>

      {/* Bottom section */}
      <div className="mt-auto space-y-3 pt-4">
        <div
          className="p-3 rounded-2xl bg-gradient-to-br from-orange-500/[0.07] to-amber-500/[0.03] border border-orange-500/10 flex items-center"
          style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
        >
          <CircularProgress value={88} size={collapsed ? 34 : 40} strokeWidth={3} />
          <div
            className="flex flex-col whitespace-nowrap ml-3 overflow-hidden"
            style={{
              width: collapsed ? 0 : 'auto', opacity: collapsed ? 0 : 1, marginLeft: collapsed ? 0 : 12,
              transition: `width ${SIDEBAR_DURATION} ${SIDEBAR_EASE}, opacity ${SIDEBAR_DURATION} ease, margin ${SIDEBAR_DURATION} ${SIDEBAR_EASE}`,
            }}
          >
            <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Throughput</span>
            <span className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>88%</span>
          </div>
        </div>

        {/* Divider */}
        <div className="mx-1">
          <div className="h-px" style={{ background: 'linear-gradient(to right, transparent, var(--border-subtle), transparent)' }} />
        </div>

        {/* Profile row */}
        <div
          className="flex items-center gap-3 py-1"
          style={{
            justifyContent: collapsed ? 'center' : 'flex-start',
            paddingLeft: collapsed ? 0 : 4, paddingRight: collapsed ? 0 : 4,
            transition: `all ${SIDEBAR_DURATION} ${SIDEBAR_EASE}`,
          }}
        >
          <div className="relative shrink-0">
            <img
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email || 'User'}`}
              className="w-9 h-9 rounded-2xl p-0.5"
              style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)' }}
              alt="Profile"
            />
            <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 shadow-[0_0_8px_rgba(16,185,129,0.4)]" style={{ borderColor: 'var(--bg-base)' }} />
          </div>
          <div
            className="flex flex-col overflow-hidden whitespace-nowrap"
            style={{ opacity: collapsed ? 0 : 1, width: collapsed ? 0 : 'auto', transition: `opacity ${SIDEBAR_DURATION} ease, width ${SIDEBAR_DURATION} ${SIDEBAR_EASE}` }}
          >
            <span className="text-sm font-bold truncate" style={{ color: 'var(--text-secondary)' }}>{user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'}</span>
            <span className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>{user?.email || 'AI/ML Lead'}</span>
          </div>
        </div>

        {/* Theme Toggle + Logout row */}
        <div className="flex gap-2">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className={`${collapsed ? 'w-full' : 'w-10'} h-9 rounded-2xl flex items-center justify-center transition-colors duration-200 cursor-pointer active:scale-[0.97] shrink-0`}
            style={{
              background: theme === 'dark' ? 'rgba(251,191,36,0.08)' : 'rgba(99,102,241,0.08)',
              border: `1px solid ${theme === 'dark' ? 'rgba(251,191,36,0.2)' : 'rgba(99,102,241,0.2)'}`,
              color: theme === 'dark' ? '#fbbf24' : '#6366f1',
            }}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Logout Button */}
          {!collapsed && (
            <button
              onClick={signOut}
              className="flex-1 h-9 rounded-2xl flex items-center justify-center gap-2 transition-colors duration-200 cursor-pointer active:scale-[0.97]"
              style={{
                background: 'var(--table-row-hover)',
                border: '1px solid var(--border-default)',
                color: 'var(--text-muted)',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#f87171'; e.currentTarget.style.borderColor = 'rgba(248,113,113,0.3)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--border-default)'; }}
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span className="text-xs font-medium">Logout</span>
            </button>
          )}
        </div>

        {/* Collapsed Logout */}
        {collapsed && (
          <button
            onClick={signOut}
            className="w-full h-9 rounded-2xl flex items-center justify-center transition-colors duration-200 cursor-pointer active:scale-[0.97]"
            style={{ background: 'var(--table-row-hover)', border: '1px solid var(--border-default)', color: 'var(--text-muted)' }}
            onMouseEnter={(e) => { e.currentTarget.style.color = '#f87171'; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; }}
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        )}

        {/* Collapse Toggle */}
        <button
          onClick={onToggleCollapse}
          className="w-full h-9 rounded-2xl flex items-center justify-center gap-2 transition-colors duration-200 group cursor-pointer active:scale-[0.97]"
          style={{ background: 'var(--table-row-hover)', border: '1px solid var(--border-default)', color: 'var(--text-muted)' }}
        >
          <span
            className="inline-flex"
            style={{ transform: collapsed ? 'rotate(180deg)' : 'rotate(0deg)', transition: `transform ${SIDEBAR_DURATION} ${SIDEBAR_EASE}` }}
          >
            <PanelLeftClose className="w-4 h-4" />
          </span>
          <span
            className="text-xs font-medium overflow-hidden whitespace-nowrap"
            style={{ width: collapsed ? 0 : 'auto', opacity: collapsed ? 0 : 1, transition: `width ${SIDEBAR_DURATION} ${SIDEBAR_EASE}, opacity ${SIDEBAR_DURATION} ease` }}
          >
            Collapse
          </span>
        </button>
      </div>
    </aside>
  );
};
