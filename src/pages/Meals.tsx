import { useState, useEffect, useTransition } from 'react';
import type { ReactNode } from 'react';
import { Search, Check, X, Trash2, Eye, Utensils } from 'lucide-react';
import { Card } from '../components/core/Card';
import { Badge } from '../components/core/Badge';
import { Button } from '../components/core/Button';
import { Input } from '../components/forms/Input';
import { Select } from '../components/forms/Select';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Table, Pagination } from '../admin/Widgets';
import type { Column } from '../admin/Widgets';
import { listMeals, approveMeal, rejectMeal, deleteMeal } from '../api/meals';
import type { Meal, MealStatus } from '../api/meals';
import type { Meta } from '../api/client';

const STATUS_TONE: Record<MealStatus, 'warning' | 'success' | 'danger'> = {
  PENDING: 'warning', APPROVED: 'success', REJECTED: 'danger',
};

const TYPE_COLOR: Record<string, string> = {
  BREAKFAST: '#f59e0b',
  LUNCH: '#6366f1',
  DINNER: '#22c55e',
  SNACK: '#3b82f6',
};

const COLUMNS: Column[] = [
  { key: 'name', label: 'Meal' },
  { key: 'type', label: 'Type', width: 110 },
  { key: 'creator', label: 'Created by' },
  { key: 'calories', label: 'Calories', align: 'right', width: 90 },
  { key: 'ingredients', label: 'Ingredients', align: 'right', width: 110 },
  { key: 'status', label: 'Status', width: 100 },
  { key: 'actions', label: 'Actions', align: 'right', width: 130 },
];

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// ─── Detail modal ─────────────────────────────────────────────────────────────

interface DetailModalProps {
  open: boolean;
  onClose: () => void;
  meal: Meal | null;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

function MealDetailModal({ open, onClose, meal, onApprove, onReject }: DetailModalProps) {
  const [working, setWorking] = useState(false);

  function handleApprove() {
    if (!meal) return;
    setWorking(true);
    approveMeal(meal.id).then(() => { onApprove(meal.id); onClose(); }).finally(() => setWorking(false));
  }

  function handleReject() {
    if (!meal) return;
    setWorking(true);
    rejectMeal(meal.id).then(() => { onReject(meal.id); onClose(); }).finally(() => setWorking(false));
  }

  if (!meal) return null;

  const color = TYPE_COLOR[meal.type] ?? '#94a3b8';

  return (
    <Modal open={open} onClose={onClose} title="Meal Details" size="sm">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <Badge tone={STATUS_TONE[meal.status]} dot={meal.status === 'PENDING'} size="sm">
            {meal.status.charAt(0) + meal.status.slice(1).toLowerCase()}
          </Badge>
          <span className="text-xs text-muted">{formatDate(meal.created_at)}</span>
        </div>

        <div className="flex items-center gap-3 p-4 bg-sunken rounded-lg border border-border-soft">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: color + '22' }}>
            <Utensils size={18} style={{ color }} />
          </div>
          <div>
            <p className="font-bold text-base text-strong m-0 leading-snug">{meal.name}</p>
            <p className="text-xs text-muted m-0 mt-0.5">
              {meal.type.charAt(0) + meal.type.slice(1).toLowerCase()} · {meal.is_public ? 'Public' : 'Private'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {([
            ['Calories', `${meal.calories} kcal`],
            ['Ingredients', String(meal.ingredients_count)],
            ['Created by', meal.created_by ?? 'System'],
            ['Visibility', meal.is_public ? 'Public' : 'Private'],
          ] as [string, string][]).map(([label, value]) => (
            <div key={label}>
              <p className="text-xs font-semibold uppercase tracking-wide text-subtle m-0 mb-0.5">{label}</p>
              <p className="text-sm font-medium text-body m-0 truncate">{value}</p>
            </div>
          ))}
        </div>

        {meal.status === 'PENDING' && (
          <div className="flex gap-2.5 pt-2 border-t border-border-soft">
            <Button variant="danger" fullWidth disabled={working} onClick={handleReject}>
              Reject
            </Button>
            <Button variant="primary" fullWidth disabled={working} onClick={handleApprove}>
              {working ? 'Working…' : 'Approve'}
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function Meals() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [mealType, setMealType] = useState('all');
  const [refetch, setRefetch] = useState(0);
  const [isPending, startTransition] = useTransition();

  const [viewTarget, setViewTarget] = useState<Meal | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Meal | null>(null);

  useEffect(() => {
    startTransition(async () => {
      try {
        const { meals: data, meta: m } = await listMeals({ page, limit: 10, search: search || undefined, status, type: mealType });
        setMeals(data);
        setMeta(m);
      } catch {
        /* keep previous rows */
      }
    });
  }, [page, search, status, mealType, refetch]);

  function applyStatusLocally(id: string, newStatus: MealStatus) {
    setMeals(prev => prev.map(m => m.id === id ? { ...m, status: newStatus } : m));
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMeal(deleteTarget.id)
      .then(() => setRefetch(r => r + 1))
      .catch(() => { });
  }

  function renderCell(row: Meal, key: string): ReactNode {
    const color = TYPE_COLOR[row.type] ?? '#94a3b8';
    switch (key) {
      case 'name':
        return (
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md flex items-center justify-center shrink-0"
              style={{ backgroundColor: color + '22' }}>
              <Utensils size={13} style={{ color }} />
            </div>
            <span className="text-sm font-semibold text-strong">{row.name}</span>
          </div>
        );
      case 'type':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-body">
            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
            {row.type.charAt(0) + row.type.slice(1).toLowerCase()}
          </span>
        );
      case 'creator':
        return <span className="text-muted text-sm font-mono">{row.created_by ?? 'System'}</span>;
      case 'calories':
        return <span className="font-bold text-strong tabular-nums">{row.calories}</span>;
      case 'ingredients':
        return <span className="text-muted tabular-nums">{row.ingredients_count}</span>;
      case 'status':
        return (
          <Badge tone={STATUS_TONE[row.status]} dot={row.status === 'PENDING'} size="sm">
            {row.status.charAt(0) + row.status.slice(1).toLowerCase()}
          </Badge>
        );
      case 'actions':
        return (
          <div className="inline-flex gap-1 justify-end">
            <button
              onClick={() => setViewTarget(row)}
              className="w-[30px] h-[30px] rounded-sm inline-flex items-center justify-center text-muted bg-transparent hover:bg-hover transition-colors duration-[120ms]"
            >
              <Eye size={15} />
            </button>
            {row.status === 'PENDING' && (
              <>
                <button
                  onClick={() => {
                    approveMeal(row.id).then(() => applyStatusLocally(row.id, 'APPROVED')).catch(() => { });
                  }}
                  className="w-[30px] h-[30px] rounded-sm inline-flex items-center justify-center bg-transparent hover:bg-success-soft transition-colors duration-[120ms]"
                  style={{ color: 'var(--success)' }}
                >
                  <Check size={15} />
                </button>
                <button
                  onClick={() => {
                    rejectMeal(row.id).then(() => applyStatusLocally(row.id, 'REJECTED')).catch(() => { });
                  }}
                  className="w-[30px] h-[30px] rounded-sm inline-flex items-center justify-center bg-transparent hover:bg-danger-soft transition-colors duration-[120ms]"
                  style={{ color: 'var(--danger)' }}
                >
                  <X size={15} />
                </button>
              </>
            )}
            {row.status !== 'PENDING' && (
              <button
                onClick={() => setDeleteTarget(row)}
                className="w-[30px] h-[30px] rounded-sm inline-flex items-center justify-center bg-transparent hover:bg-danger-soft transition-colors duration-[120ms]"
                style={{ color: 'var(--danger)' }}
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>
        );
      default:
        return null;
    }
  }

  return (
    <>
      <Card padding="md" className={isPending ? 'opacity-70 transition-opacity' : ''}>
        <div className="flex items-end gap-3 mb-5 flex-wrap">
          <div className="flex-1 min-w-[220px]">
            <Input
              iconLeft={<Search size={16} />}
              placeholder="Search meals…"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <Select
            value={status}
            onChange={e => { setStatus(e.target.value); setPage(1); }}
            options={[
              { value: 'all', label: 'Status: All' },
              { value: 'PENDING', label: 'Pending' },
              { value: 'APPROVED', label: 'Approved' },
              { value: 'REJECTED', label: 'Rejected' },
            ]}
          />
          <Select
            value={mealType}
            onChange={e => { setMealType(e.target.value); setPage(1); }}
            options={[
              { value: 'all', label: 'Type: All' },
              { value: 'BREAKFAST', label: 'Breakfast' },
              { value: 'LUNCH', label: 'Lunch' },
              { value: 'DINNER', label: 'Dinner' },
              { value: 'SNACK', label: 'Snack' },
            ]}
          />
        </div>

        <Table columns={COLUMNS} rows={meals} renderCell={renderCell} />
        <Pagination
          total={meta?.total ?? 0}
          shown={meals.length}
          label="meals"
          page={page}
          pages={meta?.total_pages ?? 1}
          onPageChange={setPage}
        />
      </Card>

      <MealDetailModal
        open={!!viewTarget}
        onClose={() => setViewTarget(null)}
        meal={viewTarget}
        onApprove={id => applyStatusLocally(id, 'APPROVED')}
        onReject={id => applyStatusLocally(id, 'REJECTED')}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete meal?"
        message={deleteTarget ? `"${deleteTarget.name}" will be permanently removed. This cannot be undone.` : ''}
        confirmLabel="Delete"
        danger
      />
    </>
  );
}
