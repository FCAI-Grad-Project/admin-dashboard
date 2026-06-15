import { useState } from 'react';
import type { FC } from 'react';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Users } from './pages/Users';
import { Meals } from './pages/Meals';
import { Reports } from './pages/Reports';
import { Ingredients } from './pages/Ingredients';
import { Notifications } from './pages/Notifications';
import { Emails } from './pages/Emails';
import { Analytics } from './pages/Analytics';
import { AuditLog } from './pages/AuditLog';
import { Settings } from './pages/Settings';
import { AppShell } from './admin/AppShell';
import { NavigationContext } from './admin/NavigationContext';

type RouteKey = 'dashboard' | 'users' | 'meals' | 'reports' | 'ingredients' | 'notifications' | 'emails' | 'analytics' | 'audit' | 'settings';

interface Route {
  title: string;
  breadcrumb: string[] | null;
  Screen: FC;
}

const ROUTES: Record<RouteKey, Route> = {
  dashboard: { title: 'Dashboard', breadcrumb: null, Screen: Dashboard },
  users: { title: 'Users', breadcrumb: ['Users'], Screen: Users },
  meals: { title: 'Meals', breadcrumb: ['Meals'], Screen: Meals },
  reports: { title: 'Reports', breadcrumb: ['Reports'], Screen: Reports },
  ingredients: { title: 'Ingredients', breadcrumb: ['Ingredients'], Screen: Ingredients },
  notifications: { title: 'Notifications', breadcrumb: ['Notifications'], Screen: Notifications },
  emails: { title: 'Emails', breadcrumb: ['Emails'], Screen: Emails },
  analytics: { title: 'Analytics', breadcrumb: ['Analytics'], Screen: Analytics },
  audit: { title: 'Audit Logs', breadcrumb: ['Audit Logs'], Screen: AuditLog },
  settings: { title: 'Settings', breadcrumb: ['Settings'], Screen: Settings },
};

export default function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('fb_token'));
  const [active, setActive] = useState<string>('dashboard');

  if (!token) {
    return (
      <Login onLogin={t => { localStorage.setItem('fb_token', t); setToken(t); }} />
    );
  }

  const route = ROUTES[active as RouteKey] ?? ROUTES.dashboard;
  const { title, breadcrumb, Screen } = route;
  return (
    <NavigationContext.Provider value={setActive}>
      <AppShell active={active} onNav={setActive} title={title} breadcrumb={breadcrumb ?? undefined}>
        <Screen />
      </AppShell>
    </NavigationContext.Provider>
  );
}
