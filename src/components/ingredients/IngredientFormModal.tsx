import { useState } from 'react';
import { Modal } from '../Modal';
import { Input } from '../forms/Input';
import { Select } from '../forms/Select';
import { Button } from '../core/Button';
import { createIngredient, updateIngredient, createPortion } from '../../api/ingredients';
import type { Ingredient, IngredientPayload, Portion, PortionUnit } from '../../api/ingredients';

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  initial?: Ingredient;
}

const PORTION_UNITS: PortionUnit[] = ['ml', 'l', 'cup', 'tbsp', 'tsp', 'pcs', 'fl_oz'];

const EMPTY: IngredientPayload = {
  name: '',
  emoji: '',
  barcode: '',
  brand: '',
  protein_per_100g: 0,
  fat_per_100g: 0,
  carbs_per_100g: 0,
  calories_per_100g: 0,
  ingredient_type_id: '',
};

export function IngredientFormModal({ open, onClose, onSaved, initial }: Props) {
  // Seeded once on mount; the parent remounts this modal via `key`, so the
  // initializer re-runs for each open (blank for create, prefilled for edit).
  const [form, setForm] = useState<IngredientPayload>(() => initial
    ? {
      name: initial.name,
      emoji: initial.emoji ?? '',
      barcode: initial.barcode ?? '',
      brand: initial.brand ?? '',
      protein_per_100g: initial.protein_per_100g,
      fat_per_100g: initial.fat_per_100g,
      carbs_per_100g: initial.carbs_per_100g,
      calories_per_100g: initial.calories_per_100g,
      ingredient_type_id: initial.ingredient_type_id,
    }
    : EMPTY);
  const [altIdsText, setAltIdsText] = useState(() => (initial?.alternative_ids ?? []).join(', '));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [portions, setPortions] = useState<Portion[]>(() => initial?.portions ?? []);
  const [portionUnit, setPortionUnit] = useState<PortionUnit>('pcs');
  const [portionLabel, setPortionLabel] = useState('');
  const [portionGrams, setPortionGrams] = useState(0);
  const [addingPortion, setAddingPortion] = useState(false);
  const [portionError, setPortionError] = useState('');

  function setField<K extends keyof IngredientPayload>(k: K, v: IngredientPayload[K]) {
    setForm(f => ({ ...f, [k]: v }));
  }

  function numField(k: 'protein_per_100g' | 'fat_per_100g' | 'carbs_per_100g' | 'calories_per_100g', label: string, unit = 'per 100g') {
    return (
      <Input
        label={`${label} (${unit})`}
        type="number"
        min={0}
        step="any"
        value={form[k]}
        onChange={e => setField(k, parseFloat(e.target.value) || 0)}
      />
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) { setError('Name is required.'); return; }
    if (form.name.length > 100) { setError('Name must be at most 100 characters.'); return; }
    if (!form.ingredient_type_id.trim()) { setError('Ingredient type is required.'); return; }
    setSaving(true);
    setError('');
    try {
      const alternative_ids = altIdsText.split(',').map(s => s.trim()).filter(Boolean);
      const payload: IngredientPayload = {
        ...form,
        emoji: form.emoji || null,
        barcode: form.barcode || null,
        brand: form.brand || null,
        alternative_ids: alternative_ids.length ? alternative_ids : undefined,
      };
      if (initial) {
        await updateIngredient(initial.id, payload);
      } else {
        await createIngredient(payload);
      }
      onSaved();
      onClose();
    } catch {
      setError('Failed to save ingredient. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function handleAddPortion() {
    if (!initial) return;
    if (portionGrams <= 0) { setPortionError('Gram weight must be greater than 0.'); return; }
    setAddingPortion(true);
    setPortionError('');
    try {
      const portion = await createPortion(initial.id, {
        unit: portionUnit,
        label: portionLabel.trim() || undefined,
        gram_weight: portionGrams,
      });
      setPortions(p => [...p, portion]);
      setPortionLabel('');
      setPortionGrams(0);
    } catch {
      setPortionError('Failed to add portion. Please try again.');
    } finally {
      setAddingPortion(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Edit Ingredient' : 'Add Ingredient'} size="md">
      <form onSubmit={handleSubmit}>
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-[1fr_auto] gap-4">
            <Input
              label="Name"
              placeholder="e.g. Chicken Breast"
              value={form.name}
              onChange={e => setField('name', e.target.value)}
              maxLength={100}
              error={error && !form.name.trim() ? error : undefined}
            />
            <Input
              label="Emoji"
              placeholder="🍗"
              value={form.emoji ?? ''}
              onChange={e => setField('emoji', e.target.value)}
              maxLength={8}
              wrapClassName="w-20"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Brand"
              placeholder="Optional"
              value={form.brand ?? ''}
              onChange={e => setField('brand', e.target.value)}
              maxLength={100}
            />
            <Input
              label="Barcode"
              placeholder="Optional"
              value={form.barcode ?? ''}
              onChange={e => setField('barcode', e.target.value)}
              maxLength={50}
            />
          </div>

          <Input
            label="Ingredient Type ID"
            hint="cuid of an existing ingredient type."
            placeholder="e.g. clx1a2b3c..."
            value={form.ingredient_type_id}
            onChange={e => setField('ingredient_type_id', e.target.value)}
            error={error && !form.ingredient_type_id.trim() ? error : undefined}
          />

          <Input
            label="Alternative Ingredient IDs"
            hint="Comma-separated cuids, optional."
            placeholder="clx..., clx..."
            value={altIdsText}
            onChange={e => setAltIdsText(e.target.value)}
          />

          <div className="grid grid-cols-2 gap-4">
            {numField('calories_per_100g', 'Calories', 'kcal per 100g')}
            {numField('protein_per_100g', 'Protein')}
          </div>
          <div className="grid grid-cols-2 gap-4">
            {numField('carbs_per_100g', 'Carbs')}
            {numField('fat_per_100g', 'Fat')}
          </div>

          {initial && (
            <p className="text-xs text-muted m-0">
              Fiber: {initial.fiber_per_100g}g per 100g — set by the backend, not editable here.
            </p>
          )}

          {error && form.name.trim() && form.ingredient_type_id.trim() && (
            <p className="text-sm text-danger-text m-0">{error}</p>
          )}

          <div className="flex justify-end gap-2.5 pt-2 border-t border-border-soft">
            <Button variant="secondary" type="button" onClick={onClose} disabled={saving}>Cancel</Button>
            <Button variant="primary" type="submit" disabled={saving}>
              {saving ? 'Saving…' : initial ? 'Save Changes' : 'Add Ingredient'}
            </Button>
          </div>

          {initial && (
            <div className="pt-4 border-t border-border-soft flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-strong m-0">Portions</h3>
              {portions.length > 0 && (
                <ul className="flex flex-col gap-1.5 m-0 p-0 list-none">
                  {portions.map(p => (
                    <li key={p.id} className="text-sm text-muted flex justify-between">
                      <span>{p.label ? `${p.label} (${p.unit})` : p.unit}</span>
                      <span className="tabular-nums">{p.gram_weight}g</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 items-end">
                <Select
                  label="Unit"
                  size="sm"
                  value={portionUnit}
                  onChange={e => setPortionUnit(e.target.value as PortionUnit)}
                  options={PORTION_UNITS}
                />
                <Input
                  label="Label"
                  size="sm"
                  placeholder="e.g. Teaspoon"
                  value={portionLabel}
                  onChange={e => setPortionLabel(e.target.value)}
                  maxLength={60}
                />
                <Input
                  label="Grams"
                  size="sm"
                  type="number"
                  min={0}
                  step="any"
                  value={portionGrams}
                  onChange={e => setPortionGrams(parseFloat(e.target.value) || 0)}
                />
                <Button variant="secondary" type="button" onClick={handleAddPortion} disabled={addingPortion}>
                  {addingPortion ? 'Adding…' : 'Add'}
                </Button>
              </div>
              {portionError && <p className="text-sm text-danger-text m-0">{portionError}</p>}
            </div>
          )}
        </div>
      </form>
    </Modal>
  );
}
