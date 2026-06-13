import { useState } from 'react';
import type { FC } from 'react';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Users } from './pages/Users';
import { Reports } from './pages/Reports';
import { Ingredients } from './pages/Ingredients';
import { Notifications } from './pages/Notifications';
import { Settings } from './pages/Settings';
import { AppShell } from './admin/AppShell';
import { Card } from './components/core/Card';
import { NavigationContext } from './admin/NavigationContext';

type RouteKey = 'dashboard' | 'users' | 'reports' | 'ingredients' | 'notifications' | 'settings';

interface Route {
  title: string;
  breadcrumb: string[] | null;
  Screen: FC;
}

function ComingSoon({ name }: { name: string }) {
  return (
    <Card padding="lg" className="max-w-[480px]">
      <p className="text-base leading-normal text-muted">{name} — coming soon.</p>
    </Card>
  );
}

const ROUTES: Record<RouteKey, Route> = {
  dashboard:     { title: 'Dashboard',     breadcrumb: null,                Screen: Dashboard },
  users:         { title: 'Users',         breadcrumb: ['Users'],           Screen: Users },
  reports:       { title: 'Reports',       breadcrumb: ['Reports'],         Screen: Reports },
  ingredients:   { title: 'Ingredients',   breadcrumb: ['Ingredients'],     Screen: Ingredients },
  notifications: { title: 'Notifications', breadcrumb: ['Notifications'],   Screen: Notifications },
  settings:      { title: 'Settings',      breadcrumb: ['Settings'],        Screen: Settings },
};

const COMING_SOON_KEYS = new Set(['meals', 'emails', 'analytics', 'audit']);

export default function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('fb_token'));
  const [active, setActive] = useState<string>('dashboard');

  if (!token) {
    return (
      <Login onLogin={t => { localStorage.setItem('fb_token', t); setToken(t); }} />
    );
  }

  const route = ROUTES[active as RouteKey];

  if (!route) {
    if (COMING_SOON_KEYS.has(active)) {
      const name = active.charAt(0).toUpperCase() + active.slice(1);
      return (
        <NavigationContext.Provider value={setActive}>
          <AppShell active={active} onNav={setActive} title={name} breadcrumb={[name]}>
            <ComingSoon name={name} />
          </AppShell>
        </NavigationContext.Provider>
      );
    }
    const fallback = ROUTES.dashboard;
    return (
      <NavigationContext.Provider value={setActive}>
        <AppShell active="dashboard" onNav={setActive} title={fallback.title}>
          <fallback.Screen />
        </AppShell>
      </NavigationContext.Provider>
    );
  }

  const { title, breadcrumb, Screen } = route;
  return (
    <NavigationContext.Provider value={setActive}>
      <AppShell active={active} onNav={setActive} title={title} breadcrumb={breadcrumb ?? undefined}>
        <Screen />
      </AppShell>
    </NavigationContext.Provider>
  );
}
