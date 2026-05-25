"use client";

import { getRecentActivity } from "@/services/profiles";
import { cn, formatDateTime, getAvatarUrl } from "@/lib/utils";
import type { ActivityLog } from "@/types";
import { useEffect, useState } from "react";
import { Activity, CheckCircle2, Clock, RefreshCw, Shield, UserPlus } from "lucide-react";

function getActivityConfig(action: string) {
  switch (action) {
    case "set_available":
      return { label: "Set status to Available", icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-950/40" };
    case "set_busy":
      return { label: "Set status to Busy", icon: Clock, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-950/40" };
    case "change_role":
      return { label: "Role updated", icon: Shield, color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-950/40" };
    default:
      return { label: action.replace(/_/g, " "), icon: Activity, color: "text-brand-500", bg: "bg-brand-50 dark:bg-brand-950/40" };
  }
}

export default function ActivityPageClient() {
  const [activity, setActivity] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await getRecentActivity(50);
    if (data) setActivity(data as ActivityLog[]);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-surface-100">Activity Log</h1>
          <p className="mt-1 text-sm text-surface-500">All team status changes and events</p>
        </div>
        <button onClick={load} className="btn-secondary flex items-center gap-2">
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      <div className="bg-white dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-800 overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="skeleton w-10 h-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-64" />
                  <div className="skeleton h-3 w-32" />
                </div>
                <div className="skeleton h-6 w-24 rounded-full" />
              </div>
            ))}
          </div>
        ) : activity.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-center">
            <Activity className="w-12 h-12 text-surface-200 dark:text-surface-700 mb-4" />
            <p className="font-medium text-surface-500">No activity recorded yet</p>
          </div>
        ) : (
          <div className="divide-y divide-surface-100 dark:divide-surface-800">
            {activity.map((item, i) => {
              const config = getActivityConfig(item.action);
              const profileData = item.profile as { full_name?: string; avatar_url?: string } | null;
              return (
                <div
                  key={item.id}
                  className={cn("flex items-center gap-4 px-6 py-4 hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors animate-fade-in")}
                  style={{ animationDelay: `${i * 20}ms`, animationFillMode: "both" }}
                >
                  <img
                    src={getAvatarUrl(profileData?.full_name ?? "User", profileData?.avatar_url)}
                    alt={profileData?.full_name}
                    className="w-9 h-9 rounded-full object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-surface-800 dark:text-surface-200">
                      <span className="font-semibold">{profileData?.full_name ?? "Unknown"}</span>
                      {" — "}
                      {config.label}
                    </p>
                    <p className="text-xs text-surface-400 mt-0.5">{formatDateTime(item.created_at)}</p>
                  </div>
                  <div className={cn("flex items-center gap-1.5 px-2.5 py-1 rounded-full shrink-0", config.bg)}>
                    <config.icon className={cn("w-3.5 h-3.5", config.color)} />
                    <span className={cn("text-xs font-medium", config.color)}>{config.label}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
