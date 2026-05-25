"use client";

import { calculateTeamStats, getRoleBadgeColor, cn } from "@/lib/utils";
import type { Profile } from "@/types";
import { BarChart3, PieChart, TrendingUp } from "lucide-react";

interface AnalyticsClientProps {
  profiles: Profile[];
}

export default function AnalyticsClient({ profiles }: AnalyticsClientProps) {
  const stats = calculateTeamStats(profiles);

  // Department breakdown
  const deptMap = profiles.reduce((acc, p) => {
    const dept = p.department || "Unassigned";
    if (!acc[dept]) acc[dept] = { total: 0, available: 0 };
    acc[dept].total++;
    if (p.is_available) acc[dept].available++;
    return acc;
  }, {} as Record<string, { total: number; available: number }>);

  const departments = Object.entries(deptMap).sort((a, b) => b[1].total - a[1].total);

  // Role breakdown
  const roleMap = profiles.reduce((acc, p) => {
    acc[p.role] = (acc[p.role] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-surface-100">Analytics</h1>
        <p className="mt-1 text-sm text-surface-500">Team availability insights</p>
      </div>

      {/* Availability overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Availability donut */}
        <div className="bg-white dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-800 p-6">
          <div className="flex items-center gap-2 mb-6">
            <PieChart className="w-4 h-4 text-brand-500" />
            <h3 className="text-sm font-semibold text-surface-900 dark:text-surface-100">Availability Split</h3>
          </div>

          {/* Visual donut via SVG */}
          <div className="flex items-center justify-center mb-6">
            <div className="relative w-32 h-32">
              <svg viewBox="0 0 36 36" className="w-32 h-32 -rotate-90">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="currentColor"
                  className="text-surface-100 dark:text-surface-800" strokeWidth="3" />
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="currentColor"
                  className="text-available" strokeWidth="3"
                  strokeDasharray={`${stats.availabilityRate} ${100 - stats.availabilityRate}`}
                  strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-surface-900 dark:text-surface-100">{stats.availabilityRate}%</span>
                <span className="text-xs text-surface-400">available</span>
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-6">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-available" />
              <span className="text-sm text-surface-600 dark:text-surface-400">Available ({stats.available})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-busy" />
              <span className="text-sm text-surface-600 dark:text-surface-400">Busy ({stats.busy})</span>
            </div>
          </div>
        </div>

        {/* Role breakdown */}
        <div className="bg-white dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-800 p-6">
          <div className="flex items-center gap-2 mb-6">
            <BarChart3 className="w-4 h-4 text-brand-500" />
            <h3 className="text-sm font-semibold text-surface-900 dark:text-surface-100">Role Distribution</h3>
          </div>
          <div className="space-y-3">
            {Object.entries(roleMap).map(([role, count]) => {
              const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
              return (
                <div key={role}>
                  <div className="flex items-center justify-between mb-1">
                    <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full", getRoleBadgeColor(role))}>
                      {role.charAt(0).toUpperCase() + role.slice(1)}
                    </span>
                    <span className="text-xs text-surface-500">{count} ({pct}%)</span>
                  </div>
                  <div className="h-1.5 bg-surface-100 dark:bg-surface-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand-500 rounded-full transition-all duration-700"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Department breakdown */}
      {departments.length > 0 && (
        <div className="bg-white dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-800 p-6">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-4 h-4 text-brand-500" />
            <h3 className="text-sm font-semibold text-surface-900 dark:text-surface-100">Department Availability</h3>
          </div>
          <div className="space-y-4">
            {departments.map(([dept, data]) => {
              const rate = Math.round((data.available / data.total) * 100);
              return (
                <div key={dept} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-surface-700 dark:text-surface-300">{dept}</span>
                    <div className="flex items-center gap-3 text-xs text-surface-400">
                      <span>{data.available}/{data.total} available</span>
                      <span className={cn(
                        "font-semibold",
                        rate >= 70 ? "text-emerald-500" : rate >= 40 ? "text-amber-500" : "text-red-500"
                      )}>{rate}%</span>
                    </div>
                  </div>
                  <div className="h-2 bg-surface-100 dark:bg-surface-800 rounded-full overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-700",
                        rate >= 70 ? "bg-available" : rate >= 40 ? "bg-busy" : "bg-red-500"
                      )}
                      style={{ width: `${rate}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
