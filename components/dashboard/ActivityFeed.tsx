"use client";

import { cn, formatRelativeTime, getAvatarUrl } from "@/lib/utils";
import type { ActivityLog } from "@/types";
import { Activity, CheckCircle2, Clock, Shield, UserPlus } from "lucide-react";

interface ActivityFeedProps {
  activity: ActivityLog[];
  loading: boolean;
}

function getActivityConfig(action: string) {
  switch (action) {
    case "set_available":
      return {
        label: "set status to available",
        icon: CheckCircle2,
        color: "text-emerald-500",
        bg: "bg-emerald-50 dark:bg-emerald-950/40",
      };
    case "set_busy":
      return {
        label: "set status to busy",
        icon: Clock,
        color: "text-amber-500",
        bg: "bg-amber-50 dark:bg-amber-950/40",
      };
    case "change_role":
      return {
        label: "role was updated",
        icon: Shield,
        color: "text-purple-500",
        bg: "bg-purple-50 dark:bg-purple-950/40",
      };
    case "signup":
    case "join":
      return {
        label: "joined the team",
        icon: UserPlus,
        color: "text-brand-500",
        bg: "bg-brand-50 dark:bg-brand-950/40",
      };
    default:
      return {
        label: action.replace(/_/g, " "),
        icon: Activity,
        color: "text-surface-400",
        bg: "bg-surface-100 dark:bg-surface-800",
      };
  }
}

export default function ActivityFeed({ activity, loading }: ActivityFeedProps) {
  return (
    <div className="rounded-2xl border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 flex flex-col h-fit max-h-[600px]">
      {/* Header */}
      <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-surface-100 dark:border-surface-800 shrink-0">
        <div className="p-1.5 rounded-lg bg-brand-50 dark:bg-brand-950/50">
          <Activity className="w-3.5 h-3.5 text-brand-500" />
        </div>
        <h3 className="text-sm font-semibold text-surface-900 dark:text-surface-100">
          Activity Feed
        </h3>
        <span className="ml-auto text-xs text-surface-400 dark:text-surface-500">
          Live
        </span>
        <span className="w-1.5 h-1.5 rounded-full bg-available animate-pulse" />
      </div>

      {/* Feed */}
      <div className="overflow-y-auto flex-1">
        {loading ? (
          <div className="p-4 space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="skeleton w-7 h-7 rounded-full shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="skeleton h-3.5 w-full" />
                  <div className="skeleton h-3 w-20" />
                </div>
              </div>
            ))}
          </div>
        ) : activity.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <Activity className="w-8 h-8 text-surface-200 dark:text-surface-700 mb-3" />
            <p className="text-sm text-surface-400 dark:text-surface-500">
              No activity yet
            </p>
          </div>
        ) : (
          <div className="relative px-4 py-3">
            {/* Timeline line */}
            <div className="absolute left-8 top-3 bottom-3 w-px bg-surface-100 dark:bg-surface-800" />

            <div className="space-y-4">
              {activity.map((item, i) => {
                const config = getActivityConfig(item.action);
                const profileData = item.profile as {
                  full_name?: string;
                  avatar_url?: string;
                  email?: string;
                } | null;

                return (
                  <div
                    key={item.id}
                    className={cn(
                      "flex items-start gap-3 animate-slide-up",
                    )}
                    style={{
                      animationDelay: `${i * 30}ms`,
                      animationFillMode: "both",
                    }}
                  >
                    {/* Avatar */}
                    <div className="relative shrink-0 z-10">
                      <img
                        src={getAvatarUrl(
                          profileData?.full_name ?? "User",
                          profileData?.avatar_url
                        )}
                        alt={profileData?.full_name ?? "User"}
                        className="w-7 h-7 rounded-full object-cover ring-2 ring-white dark:ring-surface-900"
                      />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 pt-0.5">
                      <p className="text-xs text-surface-600 dark:text-surface-400 leading-relaxed">
                        <span className="font-semibold text-surface-900 dark:text-surface-100">
                          {profileData?.full_name ?? "Someone"}
                        </span>{" "}
                        {config.label}
                      </p>
                      <p className="text-[10px] text-surface-400 dark:text-surface-500 mt-0.5">
                        {formatRelativeTime(item.created_at)}
                      </p>
                    </div>

                    {/* Action icon */}
                    <div className={cn("p-1 rounded-lg shrink-0", config.bg)}>
                      <config.icon className={cn("w-3 h-3", config.color)} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
