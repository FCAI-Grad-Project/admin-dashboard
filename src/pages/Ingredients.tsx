import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { Search, Plus } from 'lucide-react';
import { Card } from '../components/core/Card';
import { Button } from '../components/core/Button';
import { Input } from '../components/forms/Input';
import { Table, Pagination, RowActions } from '../admin/Widgets';
import type { Column } from '../admin/Widgets';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { IngredientFormModal } from '../components/ingredients/IngredientFormModal';
import { listIngredients, deleteIngredient } from '../api/ingredients';
import type { Ingredient } from '../api/ingredients';
import type { Meta } from '../api/client';

function macroCell(value: number, colorClass: string, unit = 'g'): ReactNode {
  return (
    <span className="inline-flex items-center gap-1.5 tabular-nums">
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${colorClass}`} />
      {value}{unit}
    </span>
  );
}

const COLUMNS: Column[] = [
  { key: 'name',    label: 'Ingredient' },
  { key: 'serving', label: 'Serving Size', width: 130 },
  { key: 'kcal',    label: 'Calories',     align: 'right', width: 100 },
  { key: 'protein', label: 'Protein',      align: 'right', width: 110 },
  { key: 'carbs',   label: 'Carbs',        align: 'right', width: 110 },
  { key: 'fat',     label: 'Fat',          align: 'right', width: 110 },
  { key: 'actions', label: 'Actions',      align: 'right', width: 90 },
];

export function Ingredients() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refetch, setRefetch] = useState(0);

  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Ingredient | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Ingredient | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const { ingredients: data, meta: m } = await listIngredients({ page, limit: 10, search: search || undefined });
        if (active) { setIngredients(data); setMeta(m); }
      } catch {
        /* keep previous rows */
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [page, search, refetch]);

  function handleAction(row: Ingredient, name: string) {
    if (name === 'edit') setEditTarget(row);
    if (name === 'trash') setDeleteTarget(row);
  }

  function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    deleteIngredient(deleteTarget.id)
      .then(() => setRefetch(r => r + 1))
      .catch(() => {})
      .finally(() => setDeleting(false));
  }

  function renderCell(row: Ingredient, key: string): ReactNode {
    switch (key) {
      case 'name':    return <span className="text-sm font-semibold leading-snug text-strong">{row.name}</span>;
      case 'serving': return <span className="text-muted">{row.serving_size} {row.serving_unit}</span>;
      case 'kcal':    return <span className="font-bold text-base leading-none text-strong tabular-nums">{row.calories_per_100g}</span>;
      case 'protein': return macroCell(row.protein_per_100g, 'bg-macro-protein');
      case 'carbs':   return macroCell(row.carbs_per_100g, 'bg-macro-carbs');
      case 'fat':     return macroCell(row.fat_per_100g, 'bg-macro-fat');
      case 'actions': return <RowActions items={['edit', 'trash']} onAction={name => handleAction(row, name)} />;
      default:        return null;
    }
  }

  return (
    <>
      <Card padding="md" className={loading ? 'opacity-70 transition-opacity' : ''}>
        <div className="flex items-center gap-3 mb-5">
          <div className="flex-1">
            <Input
              iconLeft={<Search size={16} />}
              placeholder="Search ingredients…"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <Button variant="primary" iconLeft={<Plus size={16} />} onClick={() => setAddOpen(true)}>
            Add Ingredient
          </Button>
        </div>
        <Table columns={COLUMNS} rows={ingredients} renderCell={renderCell} />
        <Pagination total={meta?.total ?? 0} shown={ingredients.length} label="ingredients" page={page} pages={meta?.total_pages ?? 1} onPageChange={setPage} />
      </Card>

      <IngredientFormModal
        key={addOpen ? 'add-open' : 'add-closed'}
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSaved={() => setRefetch(r => r + 1)}
      />

      <IngredientFormModal
        key={editTarget?.id ?? 'edit-none'}
        open={!!editTarget}
        onClose={() => setEditTarget(null)}
        onSaved={() => setRefetch(r => r + 1)}
        initial={editTarget ?? undefined}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete ingredient?"
        message={`"${deleteTarget?.name}" will be permanently removed from the database.`}
        confirmLabel={deleting ? 'Deleting…' : 'Delete'}
        danger
      />
    </>
  );
}
