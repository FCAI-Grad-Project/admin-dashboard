import { useState, useEffect } from 'react';
import { TrendingUp, Users, Utensils, Activity } from 'lucide-react';
import { Card, CardHeader } from '../components/core/Card';
import { Badge } from '../components/core/Badge';
import { Select } from '../components/forms/Select';
import { StatCard } from '../components/data/StatCard';
import { LineChart, AreaChart, BarChart, Donut } from '../admin/Charts';
import {
  getStats, getUserGrowth, getDailyActive, getPublicMeals,
  getTopReportedMeals, getMealDistribution,
} from '../api/dashboard';
import type { PlatformStats, TopMeal, MealDistribution } from '../api/dashboard';

const MEAL_COLORS: Record<string, string> = {
  BREAKFAST: 'var(--warning)',
  LUNCH: 'var(--primary)',
  DINNER: 'var(--success)',
  SNACK: 'var(--info)',
};

const DAY_OPTIONS = [
  { value: '7', label: 'Last 7 days' },
  { value: '14', label: 'Last 14 days' },
  { value: '30', label: 'Last 30 days' },
];

// Mock retention / engagement data (backend doesn't have these yet)
const MOCK_RETENTION = [68, 72, 65, 78, 74, 80, 77, 82, 79, 85, 81, 88, 84, 90];
const MOCK_ENGAGEMENT = [2.1, 2.4, 2.2, 2.8, 2.6, 3.1, 2.9, 3.4, 3.0, 3.6, 3.3, 3.8, 3.5, 4.0];

export function Analytics() {
  const [days, setDays] = useState('14');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [growthData, setGrowth] = useState<number[]>([]);
  const [activeData, setActive] = useState<number[]>([]);
  const [mealsData, setMeals] = useState<number[]>([]);
  const [topMeals, setTopMeals] = useState<TopMeal[]>([]);
  const [mealDist, setMealDist] = useState<MealDistribution | null>(null);

  useEffect(() => {
    const n = Number(days);
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const [s, growth, active, meals, top, dist] = await Promise.all([
          getStats(), getUserGrowth(n), getDailyActive(n), getPublicMeals(n),
          getTopReportedMeals(), getMealDistribution(),
        ]);
        if (alive) {
          setStats(s); setGrowth(growth); setActive(active); setMeals(meals);
          setTopMeals(top); setMealDist(dist);
        }
      } catch {
        /* keep previous data */
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [days]);

  const donutSegments = mealDist
    ? mealDist.distribution.map(d => ({ value: d.count, color: MEAL_COLORS[d.type] ?? 'var(--slate-400)' }))
    : [
      { value: 25, color: 'var(--warning)' },
      { value: 40, color: 'var(--primary)' },
      { value: 30, color: 'var(--success)' },
      { value: 5, color: 'var(--info)' },
    ];

  const donutLabels = mealDist
    ? mealDist.distribution.map(d => ({
      label: d.type.charAt(0) + d.type.slice(1).toLowerCase(),
      pct: d.percentage,
      color: MEAL_COLORS[d.type] ?? 'var(--slate-400)',
    }))
    : [
      { label: 'Breakfast', pct: 25, color: 'var(--warning)' },
      { label: 'Lunch', pct: 40, color: 'var(--primary)' },
      { label: 'Dinner', pct: 30, color: 'var(--success)' },
      { label: 'Snack', pct: 5, color: 'var(--info)' },
    ];

  const kpis = [
    { label: 'Total Users', value: stats?.users.total.toLocaleString() ?? '—', tone: 'indigo' as const, Icon: Users },
    { label: 'Active Users', value: stats?.users.active.toLocaleString() ?? '—', tone: 'green' as const, Icon: Activity },
    { label: 'Public Meals', value: stats?.meals.total.toLocaleString() ?? '—', tone: 'blue' as const, Icon: Utensils },
    { label: 'New Users (7d)', value: stats?.users.new_last_7d.toLocaleString() ?? '—', tone: 'amber' as const, Icon: TrendingUp },
  ];

  const daySelect = (
    <Select
      size="sm"
      value={days}
      onChange={e => setDays(e.target.value)}
      options={DAY_OPTIONS}
    />
  );

  return (
    <div className={`flex flex-col gap-5 transition-opacity duration-[180ms] ${loading ? 'opacity-60' : ''}`}>

      {/* KPI row */}
      <div className="grid grid-cols-4 gap-4">
        {kpis.map((k, i) => (
          <StatCard key={i} label={k.label} value={k.value} tone={k.tone} icon={<k.Icon size={18} />} />
        ))}
      </div>

      {/* Period selector */}
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-base text-strong m-0">Trends</h2>
        <Select size="sm" value={days} onChange={e => setDays(e.target.value)} options={DAY_OPTIONS} />
      </div>

      {/* Main charts row */}
      <div className="grid grid-cols-3 gap-4">
        <Card padding="md">
          <CardHeader title="User Growth" action={daySelect} />
          <LineChart data={growthData.length ? growthData : [4.2, 4.6, 5.1, 4.9, 5.8, 6.4, 6.1, 7.0, 7.6, 8.2, 8.0, 9.1, 9.8, 11.4]} />
        </Card>
        <Card padding="md">
          <CardHeader title="Daily Active Users" action={daySelect} />
          <AreaChart
            data={activeData.length ? activeData : [3.1, 4.8, 3.6, 5.2, 4.1, 6.8, 5.4, 7.9, 5.1, 6.2, 4.7, 7.1, 6.0, 5.6]}
            color="var(--indigo-400)"
          />
        </Card>
        <Card padding="md">
          <CardHeader title="Public Meals Created" action={daySelect} />
          <BarChart data={mealsData.length ? mealsData : [220, 340, 280, 410, 360, 520, 300, 470, 250, 390, 300, 430, 280, 360]} />
        </Card>
      </div>

      {/* Secondary charts row */}
      <div className="grid grid-cols-3 gap-4">
        <Card padding="md">
          <CardHeader title="Retention Rate %" />
          <AreaChart data={MOCK_RETENTION} color="var(--success)" />
          <p className="text-xs text-muted m-0 mt-2">Mock data — endpoint pending</p>
        </Card>
        <Card padding="md">
          <CardHeader title="Avg. Daily Log Entries" />
          <LineChart data={MOCK_ENGAGEMENT} color="var(--warning)" />
          <p className="text-xs text-muted m-0 mt-2">Mock data — endpoint pending</p>
        </Card>

        {/* Meal distribution donut */}
        <Card padding="md">
          <CardHeader title="Meal Type Distribution" />
          <div className="flex items-center justify-center gap-6 mt-2">
            <Donut size={140} segments={donutSegments} />
            <div className="flex flex-col gap-2.5">
              {donutLabels.map(({ label, pct, color }) => (
                <div key={label} className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-[3px] shrink-0" style={{ background: color }} />
                  <span className="text-sm text-body">{label}</span>
                  <span className="text-sm font-semibold text-strong ml-auto pl-3">{pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Most reported meals */}
      <Card padding="md">
        <CardHeader title="Most Reported Meals" subtitle="Top meals flagged by users across the platform" />
        {topMeals.length === 0 ? (
          <p className="text-sm text-muted">No data available.</p>
        ) : (
          <div className="flex flex-col gap-2 mt-1">
            {topMeals.map((m, i) => {
              const max = topMeals[0]?.report_count ?? 1;
              const pct = Math.round((m.report_count / max) * 100);
              const tone = m.report_count >= 10 ? 'danger' : 'warning';
              return (
                <div key={i} className="flex items-center gap-3">
                  <span className="w-5 text-xs font-bold text-subtle tabular-nums text-right shrink-0">#{i + 1}</span>
                  <span className="flex-1 text-sm font-medium text-body">{m.name}</span>
                  <div className="w-[180px] bg-slate-100 rounded-full h-1.5 shrink-0">
                    <div className="h-1.5 rounded-full" style={{ width: `${pct}%`, background: tone === 'danger' ? 'var(--danger)' : 'var(--warning)' }} />
                  </div>
                  <Badge tone={tone} size="sm">{m.report_count}</Badge>
                </div>
              );
            })}
          </div>
        )}
      </Card>

    </div>
  );
}
