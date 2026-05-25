"use client";

import { cn } from "@/lib/utils";
import type { Profile } from "@/types";
import {
  Activity,
  BarChart3,
  ChevronRight,
  LayoutDashboard,
  Settings,
  Shield,
  Users,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface SidebarProps {
  profile: Profile | null;
}

const NAV_LINKS = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  { label: "Team", href: "/dashboard/team", icon: Users },
  { label: "Activity", href: "/dashboard/activity", icon: Activity },
  { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
];

const BOTTOM_LINKS = [
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
  { label: "Admin", href: "/dashboard/admin", icon: Shield, adminOnly: true },
];

export default function Sidebar({ profile }: SidebarProps) {
  const pathname = usePathname();
  const isAdmin = profile?.role === "admin";

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-60 shrink-0 h-full border-r border-surface-200 dark:border-surface-800 bg-white/80 dark:bg-surface-900/80 backdrop-blur-sm">
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-surface-100 dark:border-surface-800">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-brand-600 shadow-sm">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-surface-900 dark:text-surface-100 tracking-tight">
            TeamPulse
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 flex flex-col gap-0.5 p-3 overflow-y-auto">
          <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-surface-400 dark:text-surface-600">
            Navigation
          </p>
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "sidebar-item group",
                isActive(link.href, link.exact) && "sidebar-item-active"
              )}
            >
              <link.icon className="w-4 h-4 shrink-0" />
              <span className="flex-1">{link.label}</span>
              {isActive(link.href, link.exact) && (
                <ChevronRight className="w-3 h-3 opacity-60" />
              )}
            </Link>
          ))}

          {/* Bottom links */}
          <div className="mt-auto pt-4 border-t border-surface-100 dark:border-surface-800 space-y-0.5">
            {BOTTOM_LINKS.filter(
              (l) => !l.adminOnly || isAdmin
            ).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "sidebar-item",
                  isActive(link.href) && "sidebar-item-active"
                )}
              >
                <link.icon className="w-4 h-4 shrink-0" />
                <span className="flex-1">{link.label}</span>
                {link.adminOnly && (
                  <span className="text-[10px] font-semibold bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 px-1.5 py-0.5 rounded-full">
                    Admin
                  </span>
                )}
              </Link>
            ))}
          </div>
        </nav>

        {/* User footer */}
        {profile && (
          <div className="p-3 border-t border-surface-100 dark:border-surface-800">
            <div className="flex items-center gap-2.5 px-2 py-2 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors cursor-pointer">
              <div className="relative shrink-0">
                <img
                  src={
                    profile.avatar_url ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.full_name)}&background=6366f1&color=ffffff&size=64`
                  }
                  alt={profile.full_name}
                  className="w-8 h-8 rounded-full object-cover"
                />
                <span
                  className={cn(
                    "presence-dot",
                    profile.is_available
                      ? "presence-dot-available"
                      : "presence-dot-busy"
                  )}
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-surface-900 dark:text-surface-100 truncate">
                  {profile.full_name}
                </p>
                <p className="text-xs text-surface-400 truncate">{profile.role}</p>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
