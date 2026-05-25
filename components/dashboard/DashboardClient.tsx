"use client";

import { useTeam } from "@/hooks/useTeam";
import type { Profile } from "@/types";
import StatsCards from "./StatsCards";
import TeamFilters from "./TeamFilters";
import TeamGrid from "./TeamGrid";
import ActivityFeed from "./ActivityFeed";
import { RefreshCw } from "lucide-react";
import { useState } from "react";

interface DashboardClientProps {
  currentProfile: Profile | null;
}

export default function DashboardClient({ currentProfile }: DashboardClientProps) {
  const [refreshing, setRefreshing] = useState(false);

  const {
    profiles,
    filteredProfiles,
    stats,
    activity,
    loading,
    updatingIds,
    filters,
    setFilters,
    toggleAvailability,
    changeRole,
    refresh,
  } = useTeam({
    currentUserId: currentProfile?.id,
    isAdmin: currentProfile?.role === "admin",
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setTimeout(() => setRefreshing(false), 600);
  };

  const departments = [
    ...new Set(profiles.map((p) => p.department).filter(Boolean) as string[]),
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-surface-100 tracking-tight">
            Team Dashboard
          </h1>
          <p className="mt-1 text-sm text-surface-500 dark:text-surface-400">
            Real-time availability across your organization
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="btn-secondary flex items-center gap-2"
          aria-label="Refresh data"
        >
          <RefreshCw
            className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
          />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* Stats */}
      <StatsCards stats={stats} loading={loading} />

      {/* Main grid: team list + activity */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6">
        <div className="space-y-4">
          {/* Filters */}
          <TeamFilters
            filters={filters}
            setFilters={setFilters}
            departments={departments}
          />

          {/* Team grid */}
          <TeamGrid
            profiles={filteredProfiles}
            currentUserId={currentProfile?.id}
            isAdmin={currentProfile?.role === "admin"}
            loading={loading}
            updatingIds={updatingIds}
            onToggleAvailability={toggleAvailability}
            onChangeRole={changeRole}
            totalCount={profiles.length}
            filteredCount={filteredProfiles.length}
          />
        </div>

        {/* Activity feed */}
        <ActivityFeed activity={activity} loading={loading} />
      </div>
    </div>
  );
}
