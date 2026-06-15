import { apiFetch } from "./client";
import type { Meta } from "./client";

export interface Ingredient {
  id: string;
  name: string;
  calories_per_100g: number;
  protein_per_100g: number;
  fat_per_100g: number;
  carbs_per_100g: number;
  fiber_per_100g: number;
  serving_size: number;
  serving_unit: string;
  type_id?: string;
}

export interface IngredientPayload {
  name: string;
  calories_per_100g: number;
  protein_per_100g: number;
  fat_per_100g: number;
  carbs_per_100g: number;
  fiber_per_100g: number;
  serving_size: number;
  serving_unit: string;
  type_id?: string;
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
    method: "PATCH",
    body: JSON.stringify(data),
  });
}
