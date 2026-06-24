import { useState, useEffect } from 'react';
import { Users, UserCheck, Soup, Clock, FileText, UserX } from 'lucide-react';
import { StatCard } from '../components/data/StatCard';
import { Card, CardHeader } from '../components/core/Card';
import { Badge } from '../components/core/Badge';
import { Select } from '../components/forms/Select';
import { LineChart, AreaChart, BarChart, Donut, ChartCard } from '../admin/Charts';
import { useNavigate } from '../admin/NavigationContext';
import {
  getStats, getUserGrowth, getMealDistribution, getDailyActive, getPublicMeals,
  getTopReportedMeals, getRecentActivity,
} from '../api/dashboard';
import type { PlatformStats, TopMeal, ActivityItem, MealDistribution } from '../api/dashboard';

const MEAL_COLORS: Record<string, string> = {
  BREAKFAST: 'var(--warning)',
  LUNCH:     'var(--primary)',
  DINNER:    'var(--success)',
  SNACK:     'var(--info)',
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

// `type` is an audit-action string (e.g. MEAL_APPROVED). Pick a dot color by intent.
function activityDot(type: string): string {
  if (/_APPROVED|_UNSUSPENDED|_RESOLVED|_CREATED/.test(type)) return 'bg-success';
  if (/_DELETED|_SUSPENDED|_REJECTED/.test(type)) return 'bg-danger';
  return 'bg-info';
}

export function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [growthData, setGrowthData] = useState<number[]>([]);
  const [activeData, setActiveData] = useState<number[]>([]);
  const [mealsData, setMealsData] = useState<number[]>([]);
  const [topMeals, setTopMeals] = useState<TopMeal[]>([]);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [mealDist, setMealDist] = useState<MealDistribution | null>(null);
  const [activityDays, setActivityDays] = useState<'7' | '30'>('30');

  useEffect(() => {
    Promise.all([
      getStats(), getUserGrowth(14), getDailyActive(14), getPublicMeals(14),
      getTopReportedMeals(), getRecentActivity(), getMealDistribution(),
    ]).then(([s, growth, active, meals, top, act, dist]) => {
      setStats(s); setGrowthData(growth); setActiveData(active); setMealsData(meals);
      setTopMeals(top); setActivity(act); setMealDist(dist);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    getRecentActivity().then(setActivity).catch(() => {});
  }, [activityDays]);

  const statCards = [
    { label: 'Total Users',       value: stats?.users.total.toLocaleString() ?? '—',  tone: 'indigo' as const, Icon: Users },
    { label: 'Active Users',      value: stats?.users.active.toLocaleString() ?? '—', tone: 'green'  as const, Icon: UserCheck },
    { label: 'Public Meals',      value: stats?.meals.total.toLocaleString() ?? '—',  tone: 'blue'   as const, Icon: Soup },
    { label: 'Pending Approvals', value: stats ? String(stats.meals.pending) : '—',   tone: 'amber'  as const, Icon: Clock },
    { label: 'Open Reports',      value: stats ? String(stats.reports.total) : '—',   tone: 'indigo' as const, Icon: FileText },
    { label: 'Suspended Users',   value: stats?.users.suspended.toLocaleString() ?? '—', tone: 'red' as const, Icon: UserX },
  ];

  const donutSegments = mealDist
    ? mealDist.distribution.map(d => ({ value: d.count, color: MEAL_COLORS[d.type] ?? 'var(--slate-400)' }))
    : [{ value: 25, color: 'var(--warning)' }, { value: 40, color: 'var(--primary)' }, { value: 30, color: 'var(--success)' }, { value: 5, color: 'var(--info)' }];

  const donutLabels = mealDist
    ? mealDist.distribution.map(d => ({ label: d.type.charAt(0) + d.type.slice(1).toLowerCase(), color: MEAL_COLORS[d.type] ?? 'var(--slate-400)' }))
    : [{ label: 'Breakfast', color: 'var(--warning)' }, { label: 'Lunch', color: 'var(--primary)' }, { label: 'Dinner', color: 'var(--success)' }, { label: 'Snack', color: 'var(--info)' }];

  return (
    <div className={`flex flex-col gap-5 transition-opacity duration-[180ms] ${loading ? 'opacity-60' : ''}`}>
      <div className="grid grid-cols-6 gap-4">
        {statCards.map((s, i) => (
          <StatCard key={i} label={s.label} value={s.value} tone={s.tone} icon={<s.Icon size={18} />} />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4">
        <ChartCard title="User Growth">
          <LineChart data={growthData.length ? growthData : [4.2, 4.6, 5.1, 4.9, 5.8, 6.4, 6.1, 7.0, 7.6, 8.2, 8.0, 9.1, 9.8, 11.4]} />
        </ChartCard>
        <ChartCard title="Daily Active Users">
          <AreaChart data={activeData.length ? activeData : [3.1, 4.8, 3.6, 5.2, 4.1, 6.8, 5.4, 7.9, 5.1, 6.2, 4.7, 7.1, 6.0, 5.6]} color="var(--indigo-400)" />
        </ChartCard>
        <ChartCard title="Public Meals Created">
          <BarChart data={mealsData.length ? mealsData : [220, 340, 280, 410, 360, 520, 300, 470, 250, 390, 300, 430, 280, 360]} />
        </ChartCard>
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: '1.3fr 1fr' }}>
        <Card padding="md">
          <CardHeader title="Most Reported Meals" action={<button onClick={() => navigate('reports')} className="text-sm font-semibold text-link border-none bg-transparent cursor-pointer p-0 hover:underline">View all</button>} />
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="text-left pb-3 text-xs font-semibold tracking-wide uppercase text-subtle">Meal</th>
                <th className="text-right pb-3 text-xs font-semibold tracking-wide uppercase text-subtle">Reports</th>
              </tr>
            </thead>
            <tbody>
              {topMeals.map((m, i) => (
                <tr key={i}>
                  <td className="py-[11px] border-t border-border-soft text-base text-body font-medium">{m.name}</td>
                  <td className="py-[11px] border-t border-border-soft text-right">
                    <Badge tone={m.report_count >= 10 ? 'danger' : 'warning'} size="sm">{m.report_count}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card padding="md">
          <CardHeader
            title="Recent Activity"
            action={
              <Select
                size="sm"
                value={activityDays}
                onChange={e => setActivityDays(e.target.value as '7' | '30')}
                options={[
                  { value: '30', label: 'Last 30 days' },
                  { value: '7',  label: 'Last 7 days' },
                ]}
              />
            }
          />
          <div className="flex gap-5 items-center">
            <ul className="list-none m-0 p-0 flex flex-col gap-3.5 flex-1">
              {activity.map((a, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${activityDot(a.type)}`} />
                  <span className="flex-1 text-base text-body">{a.text}</span>
                  <span className="text-xs text-subtle whitespace-nowrap">{timeAgo(a.created_at)}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-col items-center gap-2.5">
              <Donut size={130} segments={donutSegments} />
              <div className="flex gap-2 flex-wrap justify-center">
                {donutLabels.map(({ label, color }) => (
                  <span key={label} className="inline-flex items-center gap-1 text-xs text-muted">
                    <span className="w-2 h-2 rounded-[2px]" style={{ background: color }} />{label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
