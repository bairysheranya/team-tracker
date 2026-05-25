"use client";

import { updateRole } from "@/services/profiles";
import { cn, formatDateTime, getAvatarUrl, getRoleBadgeColor } from "@/lib/utils";
import type { Profile, UserRole } from "@/types";
import { useState } from "react";
import { toast } from "sonner";
import { Shield, Users } from "lucide-react";

interface AdminClientProps {
  profiles: Profile[];
  currentUserId: string;
}

export default function AdminClient({ profiles: initial, currentUserId }: AdminClientProps) {
  const [profiles, setProfiles] = useState(initial);

  const handleRoleChange = async (userId: string, role: UserRole) => {
    const { error } = await updateRole(userId, role);
    if (error) {
      toast.error("Failed to update role");
    } else {
      setProfiles((prev) => prev.map((p) => p.id === userId ? { ...p, role } : p));
      toast.success(`Role updated to ${role}`);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/40">
          <Shield className="w-5 h-5 text-purple-600 dark:text-purple-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-surface-100">Admin Panel</h1>
          <p className="text-sm text-surface-500">Manage team members and roles</p>
        </div>
      </div>

      {/* Summary */}
      <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-xl">
        <Users className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
        <p className="text-sm text-amber-700 dark:text-amber-300">
          {profiles.length} total members — manage roles and permissions below.
        </p>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-100 dark:border-surface-800 bg-surface-50 dark:bg-surface-950/50">
                <th className="text-left px-4 py-3 text-xs font-semibold text-surface-500 uppercase tracking-wider">Member</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-surface-500 uppercase tracking-wider hidden sm:table-cell">Department</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-surface-500 uppercase tracking-wider hidden md:table-cell">Joined</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-surface-500 uppercase tracking-wider">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-surface-500 uppercase tracking-wider">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-100 dark:divide-surface-800">
              {profiles.map((profile) => (
                <tr key={profile.id} className="hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative shrink-0">
                        <img
                          src={getAvatarUrl(profile.full_name, profile.avatar_url)}
                          alt={profile.full_name}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                        <span className={cn("presence-dot w-2.5 h-2.5",
                          profile.is_available ? "presence-dot-available" : "presence-dot-busy"
                        )} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-surface-900 dark:text-surface-100 truncate">
                          {profile.full_name}
                          {profile.id === currentUserId && (
                            <span className="ml-1.5 text-[10px] font-semibold bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-400 px-1.5 py-0.5 rounded-full">You</span>
                          )}
                        </p>
                        <p className="text-xs text-surface-400 truncate">{profile.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className="text-surface-500 dark:text-surface-400">{profile.department || "—"}</span>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="text-xs text-surface-400">{formatDateTime(profile.created_at)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn("inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium",
                      profile.is_available
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400"
                        : "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400"
                    )}>
                      <span className={cn("w-1.5 h-1.5 rounded-full", profile.is_available ? "bg-emerald-500" : "bg-amber-500")} />
                      {profile.is_available ? "Available" : "Busy"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {profile.id === currentUserId ? (
                      <span className={cn("text-xs font-medium px-2 py-1 rounded-full", getRoleBadgeColor(profile.role))}>
                        {profile.role}
                      </span>
                    ) : (
                      <select
                        value={profile.role}
                        onChange={(e) => handleRoleChange(profile.id, e.target.value as UserRole)}
                        className="text-xs border border-surface-200 dark:border-surface-700 rounded-lg px-2 py-1 bg-white dark:bg-surface-900 text-surface-700 dark:text-surface-300 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                      >
                        <option value="admin">Admin</option>
                        <option value="member">Member</option>
                        <option value="viewer">Viewer</option>
                      </select>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
