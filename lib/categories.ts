export type CategoryId =
  | "food"
  | "shelter"
  | "healthcare"
  | "clothing"
  | "financial"
  | "mental_health"
  | "employment"
  | "legal";

export interface Category {
  id: CategoryId;
  label: string;
  /** Text Search (New) query used to find this category of org */
  query: string;
  /** hex color used for markers/badges for this category */
  color: string;
}

export const CATEGORIES: Category[] = [
  { id: "food", label: "Food", query: "food bank or food pantry", color: "#0F6E56" },
  { id: "shelter", label: "Shelter", query: "homeless shelter", color: "#993C1D" },
  { id: "healthcare", label: "Healthcare", query: "free or low cost health clinic", color: "#185FA5" },
  { id: "clothing", label: "Clothing", query: "clothing donation center", color: "#534AB7" },
  { id: "financial", label: "Financial help", query: "emergency financial assistance nonprofit", color: "#854F0B" },
  { id: "mental_health", label: "Mental health", query: "low cost mental health counseling", color: "#72243E" },
  { id: "employment", label: "Employment", query: "job training and employment center", color: "#3B6D11" },
  { id: "legal", label: "Legal help", query: "free legal aid", color: "#444441" },
];

export function getCategory(id: CategoryId): Category {
  const category = CATEGORIES.find((c) => c.id === id);
  if (!category) throw new Error(`Unknown category: ${id}`);
  return category;
}

export function isCategoryId(value: string): value is CategoryId {
  return CATEGORIES.some((c) => c.id === value);
}
