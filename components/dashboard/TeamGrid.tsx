"use client";

import { cn, formatRelativeTime, getAvatarUrl, getRoleBadgeColor } from "@/lib/utils";
import type { Profile, UserRole } from "@/types";
import {
  ChevronDown,
  Loader2,
  MoreHorizontal,
  Users,
} from "lucide-react";
import { useRef, useState } from "react";
import AvailabilityToggle from "./AvailabilityToggle";

interface TeamGridProps {
  profiles: Profile[];
  currentUserId?: string;
  isAdmin?: boolean;
  loading: boolean;
  updatingIds: Set<string>;
  onToggleAvailability: (userId: string, currentStatus: boolean) => Promise<void>;
  onChangeRole: (userId: string, role: UserRole) => Promise<void>;
  totalCount: number;
  filteredCount: number;
}

export default function TeamGrid({
  profiles,
  currentUserId,
  isAdmin,
  loading,
  updatingIds,
  onToggleAvailability,
  onChangeRole,
  totalCount,
  filteredCount,
}: TeamGridProps) {
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <MemberCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  // Empty state
  if (profiles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-6 text-center rounded-2xl border-2 border-dashed border-surface-200 dark:border-surface-800">
        <div className="w-16 h-16 rounded-full bg-surface-100 dark:bg-surface-800 flex items-center justify-center mb-4">
          <Users className="w-8 h-8 text-surface-300 dark:text-surface-600" />
        </div>
        <h3 className="text-base font-semibold text-surface-700 dark:text-surface-300">
          {totalCount === 0 ? "No team members yet" : "No results found"}
        </h3>
        <p className="text-sm text-surface-400 dark:text-surface-500 mt-1 max-w-xs">
          {totalCount === 0
            ? "Team members will appear here once they sign up."
            : "Try adjusting your search or filter criteria."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {/* Result count */}
      <p className="text-xs text-surface-400 dark:text-surface-500 px-1">
        Showing {filteredCount} of {totalCount} members
      </p>

      {/* Cards */}
      {profiles.map((profile, i) => (
        <MemberCard
          key={profile.id}
          profile={profile}
          isSelf={profile.id === currentUserId}
          isAdmin={isAdmin}
          isUpdating={updatingIds.has(profile.id)}
          onToggle={() => onToggleAvailability(profile.id, profile.is_available)}
          onChangeRole={(role) => onChangeRole(profile.id, role)}
          index={i}
        />
      ))}
    </div>
  );
}

// ============================================
// Individual Member Card
// ============================================
interface MemberCardProps {
  profile: Profile;
  isSelf: boolean;
  isAdmin?: boolean;
  isUpdating: boolean;
  onToggle: () => void;
  onChangeRole: (role: UserRole) => void;
  index: number;
}

function MemberCard({
  profile,
  isSelf,
  isAdmin,
  isUpdating,
  onToggle,
  onChangeRole,
  index,
}: MemberCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const canToggle = isSelf || isAdmin;

  return (
    <div
      className={cn(
        "group flex items-center gap-4 px-4 py-3.5 rounded-2xl border transition-all duration-200",
        "bg-white dark:bg-surface-900",
        "hover:shadow-card hover:-translate-y-px",
        profile.is_available
          ? "border-surface-200 dark:border-surface-800 hover:border-emerald-200 dark:hover:border-emerald-900/50"
          : "border-surface-200 dark:border-surface-800 opacity-80 hover:opacity-100",
        "animate-slide-up"
      )}
      style={{ animationDelay: `${index * 40}ms`, animationFillMode: "both" }}
    >
      {/* Avatar with presence indicator */}
      <div className="relative shrink-0">
        <img
          src={getAvatarUrl(profile.full_name, profile.avatar_url)}
          alt={profile.full_name}
          className={cn(
            "w-10 h-10 rounded-full object-cover ring-2 transition-all duration-300",
            profile.is_available
              ? "ring-emerald-400/40"
              : "ring-surface-200 dark:ring-surface-700 grayscale-[30%]"
          )}
        />
        <span
          className={cn(
            "presence-dot",
            profile.is_available ? "presence-dot-available" : "presence-dot-busy"
          )}
          title={profile.is_available ? "Available" : "Busy"}
        />
      </div>

      {/* Name + email */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-sm font-semibold text-surface-900 dark:text-surface-100 truncate">
            {profile.full_name}
          </p>
          {isSelf && (
            <span className="text-[10px] font-semibold bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-400 px-1.5 py-0.5 rounded-full">
              You
            </span>
          )}
          <span
            className={cn(
              "text-[10px] font-semibold px-1.5 py-0.5 rounded-full",
              getRoleBadgeColor(profile.role)
            )}
          >
            {profile.role}
          </span>
        </div>
        <p className="text-xs text-surface-400 dark:text-surface-500 truncate mt-0.5">
          {profile.email}
        </p>
        {profile.department && (
          <p className="text-xs text-surface-400 dark:text-surface-500 truncate">
            {profile.department}
          </p>
        )}
      </div>

      {/* Status badge */}
      <div className="hidden sm:flex shrink-0">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium",
            profile.is_available
              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400"
              : "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400"
          )}
        >
          <span
            className={cn(
              "w-1.5 h-1.5 rounded-full",
              profile.is_available
                ? "bg-emerald-500 animate-pulse"
                : "bg-amber-500"
            )}
          />
          {profile.is_available ? "Available" : "Busy"}
        </span>
      </div>

      {/* Last updated */}
      <p className="hidden lg:block text-xs text-surface-400 dark:text-surface-500 shrink-0 w-28 text-right">
        {formatRelativeTime(profile.updated_at)}
      </p>

      {/* Toggle */}
      <div className="shrink-0 flex items-center gap-2">
        {isUpdating ? (
          <Loader2 className="w-5 h-5 text-brand-500 animate-spin" />
        ) : (
          <AvailabilityToggle
            isAvailable={profile.is_available}
            disabled={!canToggle}
            onChange={onToggle}
            aria-label={`Toggle availability for ${profile.full_name}`}
          />
        )}
      </div>

      {/* Admin actions menu */}
      {isAdmin && !isSelf && (
        <div className="relative shrink-0" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-1.5 rounded-lg text-surface-400 hover:text-surface-700 dark:hover:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors opacity-0 group-hover:opacity-100"
            aria-label="More actions"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-1 w-44 glass-card py-1.5 z-20 animate-slide-up">
              <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-surface-400">
                Change Role
              </p>
              {(["admin", "member", "viewer"] as UserRole[]).map((role) => (
                <button
                  key={role}
                  onClick={() => {
                    onChangeRole(role);
                    setMenuOpen(false);
                  }}
                  className={cn(
                    "w-full text-left px-3 py-1.5 text-sm transition-colors",
                    profile.role === role
                      ? "text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/30"
                      : "text-surface-600 dark:text-surface-400 hover:bg-surface-50 dark:hover:bg-surface-800"
                  )}
                >
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                  {profile.role === role && (
                    <span className="ml-1 text-[10px]">✓</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================
// Skeleton Loader
// ============================================
function MemberCardSkeleton() {
  return (
    <div className="flex items-center gap-4 px-4 py-3.5 rounded-2xl border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900">
      <div className="skeleton w-10 h-10 rounded-full" />
      <div className="flex-1 space-y-2">
        <div className="skeleton h-4 w-36" />
        <div className="skeleton h-3 w-48" />
      </div>
      <div className="hidden sm:block skeleton h-6 w-20 rounded-full" />
      <div className="skeleton h-6 w-11 rounded-full" />
    </div>
  );
}
