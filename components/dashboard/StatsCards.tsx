"use client";

import { cn } from "@/lib/utils";
import type { TeamStats } from "@/types";
import { Users, CheckCircle2, Clock, TrendingUp } from "lucide-react";

interface StatsCardsProps {
  stats: TeamStats;
  loading: boolean;
}

interface StatCard {
  label: string;
  value: string | number;
  subtext: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
  borderColor: string;
  trend?: string;
}

export default function StatsCards({ stats, loading }: StatsCardsProps) {
  const cards: StatCard[] = [
    {
      label: "Total Members",
      value: stats.total,
      subtext: "Across all teams",
      icon: Users,
      color: "text-brand-600 dark:text-brand-400",
      bgColor: "bg-brand-50 dark:bg-brand-950/50",
      borderColor: "border-brand-100 dark:border-brand-900/50",
    },
    {
      label: "Available Now",
      value: stats.available,
      subtext: `${stats.availabilityRate}% of team`,
      icon: CheckCircle2,
      color: "text-available dark:text-emerald-400",
      bgColor: "bg-emerald-50 dark:bg-emerald-950/50",
      borderColor: "border-emerald-100 dark:border-emerald-900/50",
    },
    {
      label: "Busy / Away",
      value: stats.busy,
      subtext: `${100 - stats.availabilityRate}% of team`,
      icon: Clock,
      color: "text-amber-600 dark:text-amber-400",
      bgColor: "bg-amber-50 dark:bg-amber-950/50",
      borderColor: "border-amber-100 dark:border-amber-900/50",
    },
    {
      label: "Availability Rate",
      value: `${stats.availabilityRate}%`,
      subtext: "Current availability",
      icon: TrendingUp,
      color: "text-purple-600 dark:text-purple-400",
      bgColor: "bg-purple-50 dark:bg-purple-950/50",
      borderColor: "border-purple-100 dark:border-purple-900/50",
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-surface-200 dark:border-surface-800 p-5 space-y-3"
          >
            <div className="skeleton h-8 w-8 rounded-xl" />
            <div className="skeleton h-7 w-16" />
            <div className="skeleton h-4 w-24" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, i) => (
        <div
          key={card.label}
          className={cn(
            "relative overflow-hidden rounded-2xl border p-5 transition-all duration-300",
            "bg-white dark:bg-surface-900",
            "hover:shadow-card-hover hover:-translate-y-0.5",
            card.borderColor,
            "animate-slide-up"
          )}
          style={{ animationDelay: `${i * 60}ms`, animationFillMode: "both" }}
        >
          {/* Icon */}
          <div className={cn("inline-flex p-2 rounded-xl mb-3", card.bgColor)}>
            <card.icon className={cn("w-4 h-4", card.color)} />
          </div>

          {/* Value */}
          <p className="text-2xl font-bold text-surface-900 dark:text-surface-100 tabular-nums">
            {card.value}
          </p>

          {/* Label */}
          <p className="text-sm font-medium text-surface-600 dark:text-surface-400 mt-0.5">
            {card.label}
          </p>

          {/* Subtext */}
          <p className="text-xs text-surface-400 dark:text-surface-500 mt-0.5">
            {card.subtext}
          </p>

          {/* Availability bar for the rate card */}
          {card.label === "Availability Rate" && (
            <div className="mt-3 h-1 bg-surface-100 dark:bg-surface-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-available rounded-full transition-all duration-700 ease-out"
                style={{ width: `${stats.availabilityRate}%` }}
              />
            </div>
          )}

          {/* Decorative background */}
          <div
            className={cn(
              "absolute -right-4 -top-4 w-20 h-20 rounded-full opacity-10",
              card.bgColor
            )}
          />
        </div>
      ))}
    </div>
  );
}
