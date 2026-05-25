"use client";

import { cn } from "@/lib/utils";
import type { FilterState, UserRole } from "@/types";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";

interface TeamFiltersProps {
  filters: FilterState;
  setFilters: (f: Partial<FilterState>) => void;
  departments: string[];
}

export default function TeamFilters({
  filters,
  setFilters,
  departments,
}: TeamFiltersProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const hasActiveFilters =
    filters.search ||
    filters.role !== "all" ||
    filters.status !== "all" ||
    filters.department !== "all";

  const clearAll = () => {
    setFilters({ search: "", role: "all", status: "all", department: "all" });
  };

  return (
    <div className="space-y-3">
      {/* Search + advanced toggle */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => setFilters({ search: e.target.value })}
            placeholder="Search by name, email or department…"
            className="input-field pl-9 pr-4"
            aria-label="Search team members"
          />
          {filters.search && (
            <button
              onClick={() => setFilters({ search: "" })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-600 transition-colors"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={cn(
            "btn-secondary flex items-center gap-2 shrink-0",
            showAdvanced && "bg-brand-50 border-brand-200 text-brand-700 dark:bg-brand-950/50 dark:border-brand-900 dark:text-brand-400"
          )}
          aria-label="Toggle advanced filters"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="hidden sm:inline">Filters</span>
          {hasActiveFilters && (
            <span className="w-1.5 h-1.5 rounded-full bg-brand-500" />
          )}
        </button>

        {hasActiveFilters && (
          <button
            onClick={clearAll}
            className="btn-secondary text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Advanced filters */}
      {showAdvanced && (
        <div className="flex flex-wrap gap-2 p-3 bg-surface-50 dark:bg-surface-900/50 rounded-xl border border-surface-200 dark:border-surface-800 animate-fade-in">
          {/* Status */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-medium text-surface-500 dark:text-surface-400">
              Status:
            </span>
            {(["all", "available", "busy"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilters({ status: s })}
                className={cn(
                  "px-2.5 py-1 rounded-lg text-xs font-medium transition-all",
                  filters.status === s
                    ? s === "available"
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400"
                      : s === "busy"
                      ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400"
                      : "bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-400"
                    : "bg-white dark:bg-surface-800 text-surface-600 dark:text-surface-400 border border-surface-200 dark:border-surface-700"
                )}
              >
                {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>

          {/* Role */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-medium text-surface-500 dark:text-surface-400">
              Role:
            </span>
            {(["all", "admin", "member", "viewer"] as const).map((r) => (
              <button
                key={r}
                onClick={() => setFilters({ role: r as UserRole | "all" })}
                className={cn(
                  "px-2.5 py-1 rounded-lg text-xs font-medium transition-all",
                  filters.role === r
                    ? "bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-400"
                    : "bg-white dark:bg-surface-800 text-surface-600 dark:text-surface-400 border border-surface-200 dark:border-surface-700"
                )}
              >
                {r === "all" ? "All" : r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>

          {/* Department */}
          {departments.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-medium text-surface-500 dark:text-surface-400">
                Dept:
              </span>
              <button
                onClick={() => setFilters({ department: "all" })}
                className={cn(
                  "px-2.5 py-1 rounded-lg text-xs font-medium transition-all",
                  filters.department === "all"
                    ? "bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-400"
                    : "bg-white dark:bg-surface-800 text-surface-600 dark:text-surface-400 border border-surface-200 dark:border-surface-700"
                )}
              >
                All
              </button>
              {departments.map((d) => (
                <button
                  key={d}
                  onClick={() => setFilters({ department: d })}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-xs font-medium transition-all",
                    filters.department === d
                      ? "bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-400"
                      : "bg-white dark:bg-surface-800 text-surface-600 dark:text-surface-400 border border-surface-200 dark:border-surface-700"
                  )}
                >
                  {d}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
