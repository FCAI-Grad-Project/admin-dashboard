import { useState, useEffect } from 'react';
import { Modal } from '../Modal';
import { Input } from '../forms/Input';
import { Select } from '../forms/Select';
import { Button } from '../core/Button';
import { createIngredient, updateIngredient } from '../../api/ingredients';
import type { Ingredient, IngredientPayload } from '../../api/ingredients';

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  initial?: Ingredient;
}

const UNITS = ['g', 'ml', 'oz', 'cup', 'tbsp', 'tsp', 'piece'];

const EMPTY: IngredientPayload = {
  name: '',
  serving_size: 100,
  serving_unit: 'g',
  calories_per_100g: 0,
  protein_per_100g: 0,
  carbs_per_100g: 0,
  fat_per_100g: 0,
  fiber_per_100g: 0,
};

export function IngredientFormModal({ open, onClose, onSaved, initial }: Props) {
  const [form, setForm] = useState<IngredientPayload>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setForm(initial
        ? {
            name: initial.name,
            serving_size: initial.serving_size,
            serving_unit: initial.serving_unit,
            calories_per_100g: initial.calories_per_100g,
            protein_per_100g: initial.protein_per_100g,
            carbs_per_100g: initial.carbs_per_100g,
            fat_per_100g: initial.fat_per_100g,
            fiber_per_100g: initial.fiber_per_100g,
          }
        : EMPTY);
      setError('');
    }
  }, [open, initial]);

  function setField<K extends keyof IngredientPayload>(k: K, v: IngredientPayload[K]) {
    setForm(f => ({ ...f, [k]: v }));
  }

  function numField(k: keyof IngredientPayload, label: string, unit = 'per 100g') {
    return (
      <Input
        label={`${label} (${unit})`}
        type="number"
        min={0}
        step="any"
        value={form[k] as number}
        onChange={e => setField(k, parseFloat(e.target.value) || 0)}
      />
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) { setError('Name is required.'); return; }
    setSaving(true);
    setError('');
    try {
      if (initial) {
        await updateIngredient(initial.id, form);
      } else {
        await createIngredient(form);
      }
      onSaved();
      onClose();
    } catch {
      setError('Failed to save ingredient. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Edit Ingredient' : 'Add Ingredient'} size="md">
      <form onSubmit={handleSubmit}>
        <div className="flex flex-col gap-4">
          <Input
            label="Name"
            placeholder="e.g. Chicken Breast"
            value={form.name}
            onChange={e => setField('name', e.target.value)}
            error={error && !form.name.trim() ? error : undefined}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Serving Size"
              type="number"
              min={0}
              step="any"
              value={form.serving_size}
              onChange={e => setField('serving_size', parseFloat(e.target.value) || 0)}
            />
            <Select
              label="Serving Unit"
              value={form.serving_unit}
              onChange={e => setField('serving_unit', e.target.value)}
              options={UNITS}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {numField('calories_per_100g', 'Calories', 'kcal per 100g')}
            {numField('protein_per_100g', 'Protein')}
          </div>
          <div className="grid grid-cols-2 gap-4">
            {numField('carbs_per_100g', 'Carbs')}
            {numField('fat_per_100g', 'Fat')}
          </div>
          {numField('fiber_per_100g', 'Fiber')}

          {error && form.name.trim() && (
            <p className="text-sm text-danger-text m-0">{error}</p>
          )}

          <div className="flex justify-end gap-2.5 pt-2 border-t border-border-soft">
            <Button variant="secondary" type="button" onClick={onClose} disabled={saving}>Cancel</Button>
            <Button variant="primary" type="submit" disabled={saving}>
              {saving ? 'Saving…' : initial ? 'Save Changes' : 'Add Ingredient'}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
