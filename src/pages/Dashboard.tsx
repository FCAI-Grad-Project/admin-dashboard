import { useState, useEffect } from 'react';
import { Users, UserCheck, Soup, Clock, FileText, UserX } from 'lucide-react';
import { StatCard } from '../components/data/StatCard';
import { Card, CardHeader } from '../components/core/Card';
import { LineChart, Donut, ChartCard } from '../admin/Charts';
import { getStats, getUserGrowth, getMealDistribution } from '../api/dashboard';
import type { PlatformStats, MealDistribution } from '../api/dashboard';

const MEAL_COLORS: Record<string, string> = {
  BREAKFAST: 'var(--warning)',
  LUNCH:     'var(--primary)',
  DINNER:    'var(--success)',
  SNACK:     'var(--info)',
};

export function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [growthData, setGrowthData] = useState<number[]>([]);
  const [mealDist, setMealDist] = useState<MealDistribution | null>(null);

  useEffect(() => {
    Promise.all([
      getStats(), getUserGrowth(14), getMealDistribution(),
    ]).then(([s, growth, dist]) => {
      setStats(s); setGrowthData(growth); setMealDist(dist);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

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

      <div className="grid grid-cols-2 gap-4">
        <ChartCard title="User Growth">
          <LineChart data={growthData.length ? growthData : [4.2, 4.6, 5.1, 4.9, 5.8, 6.4, 6.1, 7.0, 7.6, 8.2, 8.0, 9.1, 9.8, 11.4]} />
        </ChartCard>

        <Card padding="md">
          <CardHeader title="Meal Type Distribution" />
          <div className="flex items-center justify-center gap-6 mt-2">
            <Donut size={130} segments={donutSegments} />
            <div className="flex flex-col gap-2 flex-wrap justify-center">
              {donutLabels.map(({ label, color }) => (
                <span key={label} className="inline-flex items-center gap-1.5 text-xs text-muted">
                  <span className="w-2 h-2 rounded-[2px]" style={{ background: color }} />{label}
                </span>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
