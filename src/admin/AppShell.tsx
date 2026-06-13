import { useState, useRef, useEffect, type ReactNode } from 'react';
import { Avatar } from '../components/core/Avatar';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useNavigate } from './NavigationContext';
import fitbiteMark from '../../design/assets/fitbite-mark.svg';
import {
  LayoutDashboard, Users, Utensils, FileClock, Apple, Bell,
  Mail, BarChart3, ScrollText, Settings, ChevronDown, ChevronRight,
  LogOut, type LucideIcon,
} from 'lucide-react';

interface NavItem {
  key: string;
  label: string;
  Icon: LucideIcon;
  caret?: boolean;
}

const NAV: NavItem[] = [
  { key: 'dashboard',     label: 'Dashboard',     Icon: LayoutDashboard },
  { key: 'users',         label: 'Users',          Icon: Users },
  { key: 'meals',         label: 'Meals',          Icon: Utensils,  caret: true },
  { key: 'reports',       label: 'Reports',        Icon: FileClock },
  { key: 'ingredients',   label: 'Ingredients',    Icon: Apple },
  { key: 'notifications', label: 'Notifications',  Icon: Bell },
  { key: 'emails',        label: 'Emails',         Icon: Mail },
  { key: 'analytics',     label: 'Analytics',      Icon: BarChart3, caret: true },
  { key: 'audit',         label: 'Audit Logs',     Icon: ScrollText },
  { key: 'settings',      label: 'Settings',       Icon: Settings },
];

function NavItemButton({ item, active, onNav }: { item: NavItem; active: string; onNav: (key: string) => void }) {
  const on = active === item.key;
  return (
    <button
      onClick={() => onNav(item.key)}
      className={[
        'flex items-center gap-3 w-full px-3 py-2.5 border-none cursor-pointer text-left rounded-md',
        'font-semibold text-sm leading-snug font-sans',
        'transition-[background,color] duration-[120ms]',
        on
          ? 'bg-primary text-white'
          : 'bg-transparent text-on-dark-muted hover:bg-sidebar-hover hover:text-on-dark',
      ].join(' ')}
    >
      <item.Icon size={19} strokeWidth={on ? 2.2 : 1.9} className="shrink-0" />
      <span className="flex-1">{item.label}</span>
      {item.caret && <ChevronDown size={15} strokeWidth={2} className="opacity-70" />}
    </button>
  );
}

function Sidebar({ active, onNav, onSignOut }: { active: string; onNav: (key: string) => void; onSignOut: () => void }) {
  return (
    <aside className="w-[248px] shrink-0 bg-sidebar h-full flex flex-col border-r border-[var(--border-sidebar)]">
      <div className="flex items-center gap-2.5 px-5 py-[20px] pb-[18px]">
        <img src={fitbiteMark} width="30" height="30" alt="" className="rounded-[7px]" />
        <span className="font-extrabold text-[20px] leading-none tracking-tight font-sans text-white">FitBite</span>
      </div>
      <nav className="flex flex-col gap-[3px] px-3 py-1.5 flex-1 overflow-y-auto">
        {NAV.map(it => <NavItemButton key={it.key} item={it} active={active} onNav={onNav} />)}
      </nav>
      <div className="p-3.5 border-t border-[var(--border-sidebar)]">
        <button
          onClick={onSignOut}
          className="flex items-center gap-3 w-full px-3 py-2.5 border-none bg-transparent cursor-pointer rounded-md text-on-dark-muted text-sm font-medium font-sans leading-snug hover:text-on-dark transition-colors duration-[120ms]"
        >
          <LogOut size={19} strokeWidth={1.9} /> Sign out
        </button>
      </div>
    </aside>
  );
}

function TopIcon({ Icon, badge, onClick }: { Icon: LucideIcon; badge?: boolean; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="relative w-[38px] h-[38px] rounded-md border border-border-soft bg-white text-muted cursor-pointer inline-flex items-center justify-center hover:bg-hover transition-colors duration-[120ms]"
    >
      <Icon size={18} />
      {badge && <span className="absolute top-2 right-[9px] w-[7px] h-[7px] rounded-full bg-danger border-[1.5px] border-white" />}
    </button>
  );
}

function Topbar({ title, onSignOut }: { title: string; onSignOut: () => void }) {
  const navigate = useNavigate();
  const [avatarOpen, setAvatarOpen] = useState(false);
  const avatarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!avatarOpen) return;
    function handleClick(e: MouseEvent) {
      if (avatarRef.current && !avatarRef.current.contains(e.target as Node)) {
        setAvatarOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [avatarOpen]);

  return (
    <header className="h-[68px] shrink-0 bg-white border-b border-border-soft flex items-center gap-4 px-7">
      <h1 className="font-bold text-xl leading-tight text-strong">{title}</h1>
      <div className="flex-1" />
      <TopIcon Icon={Bell} badge onClick={() => navigate('notifications')} />
      <TopIcon Icon={Mail} onClick={() => navigate('emails')} />
      <div ref={avatarRef} className="relative">
        <button
          onClick={() => setAvatarOpen(v => !v)}
          className="flex items-center gap-2.5 pl-1.5 border-none bg-transparent cursor-pointer rounded-md p-1 hover:bg-hover transition-colors duration-[120ms]"
        >
          <Avatar name="Admin User" size={36} />
          <span className="text-sm font-semibold leading-snug text-strong">Admin</span>
          <ChevronDown size={15} className="text-subtle" />
        </button>
        {avatarOpen && (
          <div className="absolute right-0 top-full mt-1.5 w-[180px] bg-white rounded-lg border border-border-soft shadow-lg z-40 py-1 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-border-soft">
              <p className="text-xs font-semibold text-muted leading-snug m-0">Signed in as</p>
              <p className="text-sm font-semibold text-strong leading-snug m-0 mt-0.5 truncate">Admin</p>
            </div>
            <button
              onClick={() => { setAvatarOpen(false); onSignOut(); }}
              className="flex items-center gap-2 w-full px-4 py-2.5 text-sm font-medium text-danger border-none bg-transparent cursor-pointer hover:bg-danger-soft transition-colors duration-[120ms] text-left"
            >
              <LogOut size={15} />
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

function Breadcrumb({ items }: { items: string[] }) {
  return (
    <nav className="flex items-center gap-1.5 mb-[22px]">
      {items.map((it, i) => (
        <span key={i} className="inline-flex items-center gap-1.5">
          {i > 0 && <ChevronRight size={13} className="text-subtle" />}
          <span className={`text-xs leading-snug ${i === items.length - 1 ? 'text-body font-semibold' : 'text-muted font-medium'}`}>
            {it}
          </span>
        </span>
      ))}
    </nav>
  );
}

interface AppShellProps {
  active: string;
  onNav: (key: string) => void;
  title: string;
  breadcrumb?: string[];
  children: ReactNode;
}

export function AppShell({ active, onNav, title, breadcrumb, children }: AppShellProps) {
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  function doSignOut() {
    localStorage.removeItem('fb_token');
    window.location.reload();
  }

  return (
    <>
      <div className="flex h-screen bg-page">
        <Sidebar active={active} onNav={onNav} onSignOut={() => setConfirmSignOut(true)} />
        <div className="flex-1 flex flex-col min-w-0">
          <Topbar title={title} onSignOut={() => setConfirmSignOut(true)} />
          <main className="flex-1 overflow-y-auto px-7 pt-[26px] pb-10">
            {breadcrumb && <Breadcrumb items={breadcrumb} />}
            {children}
          </main>
        </div>
      </div>
      <ConfirmDialog
        open={confirmSignOut}
        onClose={() => setConfirmSignOut(false)}
        onConfirm={doSignOut}
        title="Sign out?"
        message="You will be returned to the login screen."
        confirmLabel="Sign out"
        danger
      />
    </>
  );
}
