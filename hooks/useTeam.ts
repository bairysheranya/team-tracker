"use client";

import { createClient } from "@/lib/supabase/client";
import {
  getAllProfiles,
  getRecentActivity,
  logActivity,
  updateAvailability,
  updateRole,
} from "@/services/profiles";
import type { ActivityLog, FilterState, Profile, TeamStats, UserRole } from "@/types";
import { calculateTeamStats } from "@/lib/utils";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

interface UseTeamOptions {
  currentUserId?: string;
  isAdmin?: boolean;
}

interface UseTeamReturn {
  profiles: Profile[];
  filteredProfiles: Profile[];
  stats: TeamStats;
  activity: ActivityLog[];
  loading: boolean;
  updatingIds: Set<string>;
  filters: FilterState;
  setFilters: (filters: Partial<FilterState>) => void;
  toggleAvailability: (userId: string, currentStatus: boolean) => Promise<void>;
  changeRole: (userId: string, role: UserRole) => Promise<void>;
  refresh: () => Promise<void>;
}

export function useTeam({ currentUserId, isAdmin }: UseTeamOptions = {}): UseTeamReturn {
  const supabase = createClient();

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activity, setActivity] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingIds, setUpdatingIds] = useState<Set<string>>(new Set());
  const [filters, setFiltersState] = useState<FilterState>({
    search: "",
    role: "all",
    status: "all",
    department: "all",
  });

  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  // ============================================
  // Load initial data
  // ============================================
  const loadData = useCallback(async () => {
    setLoading(true);
    const [profilesRes, activityRes] = await Promise.all([
      getAllProfiles(),
      getRecentActivity(15),
    ]);

    if (profilesRes.data) setProfiles(profilesRes.data);
    if (activityRes.data) setActivity(activityRes.data as ActivityLog[]);
    setLoading(false);
  }, []);

  // ============================================
  // Real-time subscription setup
  // Supabase broadcasts DB changes via WebSocket.
  // When any profile row changes, we update local state
  // without a full refetch — just patch the changed record.
  // ============================================
  useEffect(() => {
    loadData();

    // Subscribe to all changes on the profiles table
    const channel = supabase
      .channel("profiles-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "profiles" },
        (payload) => {
          const { eventType, new: newRecord, old: oldRecord } = payload;

          if (eventType === "INSERT") {
            setProfiles((prev) => {
              // Avoid duplicates
              if (prev.find((p) => p.id === (newRecord as Profile).id)) return prev;
              return [...prev, newRecord as Profile].sort((a, b) =>
                a.full_name.localeCompare(b.full_name)
              );
            });
          } else if (eventType === "UPDATE") {
            // Patch only the changed record — this is the optimistic update reconciliation
            setProfiles((prev) =>
              prev.map((p) =>
                p.id === (newRecord as Profile).id ? (newRecord as Profile) : p
              )
            );
          } else if (eventType === "DELETE") {
            setProfiles((prev) =>
              prev.filter((p) => p.id !== (oldRecord as Profile).id)
            );
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "activity_logs" },
        () => {
          // Reload activity on new log
          getRecentActivity(15).then(({ data }) => {
            if (data) setActivity(data as ActivityLog[]);
          });
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          console.log("[Realtime] Connected to profiles channel");
        }
      });

    channelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadData, supabase]);

  // ============================================
  // Optimistic Availability Toggle
  //
  // Flow:
  //  1. Immediately flip the UI (optimistic update)
  //  2. Mark user as "updating" (shows spinner)
  //  3. Fire DB update in background
  //  4. On success: realtime subscription confirms final value
  //  5. On failure: rollback to original value + show error toast
  // ============================================
  const toggleAvailability = useCallback(
    async (userId: string, currentStatus: boolean) => {
      const newStatus = !currentStatus;
      const originalProfiles = [...profiles];

      // Step 1: Optimistic update
      setProfiles((prev) =>
        prev.map((p) =>
          p.id === userId
            ? { ...p, is_available: newStatus, updated_at: new Date().toISOString() }
            : p
        )
      );

      // Step 2: Mark as updating
      setUpdatingIds((prev) => new Set(prev).add(userId));

      try {
        // Step 3: DB update
        const { error } = await updateAvailability(userId, newStatus);

        if (error) throw new Error(error);

        // Log activity
        await logActivity(
          userId,
          newStatus ? "set_available" : "set_busy",
          { previous: currentStatus }
        );

        toast.success(
          newStatus ? "You are now available" : "Status set to busy",
          { duration: 2500 }
        );
      } catch (err) {
        // Step 5: Rollback on failure
        setProfiles(originalProfiles);
        toast.error("Failed to update status. Please try again.");
        console.error("[toggleAvailability] Error:", err);
      } finally {
        setUpdatingIds((prev) => {
          const next = new Set(prev);
          next.delete(userId);
          return next;
        });
      }
    },
    [profiles]
  );

  // ============================================
  // Admin: Update user role
  // ============================================
  const changeRole = useCallback(
    async (userId: string, role: UserRole) => {
      if (!isAdmin) {
        toast.error("Only admins can change roles.");
        return;
      }

      const { error } = await updateRole(userId, role);
      if (error) {
        toast.error("Failed to update role.");
      } else {
        await logActivity(currentUserId!, "change_role", { target: userId, role });
        toast.success(`Role updated to ${role}`);
      }
    },
    [isAdmin, currentUserId]
  );

  // ============================================
  // Filtering Logic
  // ============================================
  const filteredProfiles = profiles.filter((profile) => {
    const search = filters.search.toLowerCase();
    const matchesSearch =
      !search ||
      profile.full_name.toLowerCase().includes(search) ||
      profile.email.toLowerCase().includes(search) ||
      (profile.department?.toLowerCase().includes(search) ?? false);

    const matchesRole =
      filters.role === "all" || profile.role === filters.role;

    const matchesStatus =
      filters.status === "all" ||
      (filters.status === "available" && profile.is_available) ||
      (filters.status === "busy" && !profile.is_available);

    const matchesDepartment =
      filters.department === "all" ||
      profile.department === filters.department;

    return matchesSearch && matchesRole && matchesStatus && matchesDepartment;
  });

  const setFilters = useCallback((partial: Partial<FilterState>) => {
    setFiltersState((prev) => ({ ...prev, ...partial }));
  }, []);

  const stats = calculateTeamStats(profiles);

  return {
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
    refresh: loadData,
  };
}
