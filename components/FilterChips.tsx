"use client";

import { CATEGORIES, CategoryId } from "@/lib/categories";

interface FilterChipsProps {
  active: Set<CategoryId>;
  onToggle: (id: CategoryId) => void;
  onSelectAll: () => void;
}

export default function FilterChips({ active, onToggle, onSelectAll }: FilterChipsProps) {
  const allActive = active.size === CATEGORIES.length;

  return (
    <div className="flex gap-2 overflow-x-auto border-b border-black/10 px-4 py-2.5 dark:border-white/10">
      <button
        onClick={onSelectAll}
        className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
          allActive
            ? "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200"
            : "border border-zinc-300 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
        }`}
      >
        All
      </button>
      {CATEGORIES.map((category) => {
        const isActive = active.has(category.id);
        return (
          <button
            key={category.id}
            onClick={() => onToggle(category.id)}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
              isActive
                ? "border-transparent text-white"
                : "border-zinc-300 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
            }`}
            style={isActive ? { backgroundColor: category.color } : undefined}
          >
            {category.label}
          </button>
        );
      })}
    </div>
  );
}
