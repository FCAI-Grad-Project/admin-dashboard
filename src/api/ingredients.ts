import { apiFetch } from "./client";
import type { Meta } from "./client";

export type PortionUnit = "ml" | "l" | "cup" | "tbsp" | "tsp" | "pcs" | "fl_oz";

export interface Portion {
  id: string;
  unit: PortionUnit;
  label: string | null;
  gram_weight: number;
}

export interface Ingredient {
  id: string;
  name: string;
  emoji: string | null;
  barcode: string | null;
  brand: string | null;
  protein_per_100g: number;
  fat_per_100g: number;
  carbs_per_100g: number;
  calories_per_100g: number;
  // Returned by the API but not writable on create/update — defaults to 0 at the DB level.
  fiber_per_100g: number;
  ingredient_type_id: string;
  alternative_ids?: string[];
  portions?: Portion[];
}

export interface IngredientPayload {
  name: string;
  emoji?: string | null;
  barcode?: string | null;
  brand?: string | null;
  protein_per_100g: number;
  fat_per_100g: number;
  carbs_per_100g: number;
  calories_per_100g: number;
  ingredient_type_id: string;
  alternative_ids?: string[];
}

export interface ListIngredientsParams {
  page?: number;
  limit?: number;
  search?: string;
}

export async function listIngredients(
  params: ListIngredientsParams = {},
): Promise<{ ingredients: Ingredient[]; meta: Meta }> {
  const q = new URLSearchParams();
  if (params.page) q.set("page", String(params.page));
  if (params.limit) q.set("limit", String(params.limit));
  if (params.search) q.set("search", params.search);
  return apiFetch<{ ingredients: Ingredient[]; meta: Meta }>(
    `/ingredients?${q}`,
  );
}

export async function deleteIngredient(id: string): Promise<void> {
  await apiFetch<unknown>(`/ingredients/${id}`, { method: "DELETE" });
}

export async function createIngredient(
  data: IngredientPayload,
): Promise<Ingredient> {
  return apiFetch<Ingredient>("/ingredients", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateIngredient(
  id: string,
  data: Partial<IngredientPayload>,
): Promise<Ingredient> {
  return apiFetch<Ingredient>(`/ingredients/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export interface PortionPayload {
  unit: PortionUnit;
  label?: string;
  gram_weight: number;
}

export async function createPortion(
  ingredientId: string,
  data: PortionPayload,
): Promise<Portion> {
  return apiFetch<Portion>(`/ingredients/${ingredientId}/portions`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}
