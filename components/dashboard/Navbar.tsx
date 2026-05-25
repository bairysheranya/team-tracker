"use client";

import { signOut } from "@/services/auth";
import { cn, getAvatarUrl } from "@/lib/utils";
import type { Profile } from "@/types";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Bell,
  ChevronDown,
  LogOut,
  Moon,
  Settings,
  Sun,
  User,
  Zap,
  Menu,
  X,
} from "lucide-react";
import Link from "next/link";

interface NavbarProps {
  profile: Profile | null;
}

export default function Navbar({ profile }: NavbarProps) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (error) {
      toast.error("Sign out failed");
    } else {
      toast.success("Signed out");
      router.push("/auth/login");
    }
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-3.5 bg-white/80 dark:bg-surface-900/80 backdrop-blur-sm border-b border-surface-200 dark:border-surface-800">
      {/* Left: Mobile logo + page title */}
      <div className="flex items-center gap-3">
        {/* Mobile logo */}
        <div className="md:hidden flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center">
            <Zap className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-bold text-sm text-surface-900 dark:text-surface-100">
            TeamPulse
          </span>
        </div>
        <div className="hidden md:block">
          <h2 className="text-sm font-semibold text-surface-900 dark:text-surface-100">
            Team Availability
          </h2>
          <p className="text-xs text-surface-400 dark:text-surface-500">
            Real-time status tracker
          </p>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        {mounted && (
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-2 rounded-xl text-surface-500 hover:text-surface-900 dark:hover:text-surface-100 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>
        )}

        {/* Notifications */}
        <button className="relative p-2 rounded-xl text-surface-500 hover:text-surface-900 dark:hover:text-surface-100 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-brand-500 rounded-full" />
        </button>

        {/* User menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className={cn(
              "flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl transition-colors",
              "hover:bg-surface-100 dark:hover:bg-surface-800",
              menuOpen && "bg-surface-100 dark:bg-surface-800"
            )}
            aria-expanded={menuOpen}
            aria-haspopup="true"
          >
            <div className="relative">
              <img
                src={getAvatarUrl(profile?.full_name ?? "User", profile?.avatar_url)}
                alt={profile?.full_name ?? "User"}
                className="w-7 h-7 rounded-full object-cover"
              />
              <span
                className={cn(
                  "presence-dot w-2 h-2",
                  profile?.is_available
                    ? "presence-dot-available"
                    : "presence-dot-busy"
                )}
              />
            </div>
            <span className="hidden sm:block text-sm font-medium text-surface-700 dark:text-surface-300 max-w-[120px] truncate">
              {profile?.full_name ?? "User"}
            </span>
            <ChevronDown
              className={cn(
                "w-3.5 h-3.5 text-surface-400 transition-transform duration-200",
                menuOpen && "rotate-180"
              )}
            />
          </button>

          {/* Dropdown */}
          {menuOpen && (
            <div className="absolute right-0 top-full mt-2 w-52 glass-card py-1.5 animate-slide-up origin-top-right z-50">
              {/* User info */}
              <div className="px-3 py-2 border-b border-surface-100 dark:border-surface-800 mb-1">
                <p className="text-sm font-medium text-surface-900 dark:text-surface-100 truncate">
                  {profile?.full_name}
                </p>
                <p className="text-xs text-surface-400 truncate">{profile?.email}</p>
              </div>

              <Link
                href="/dashboard/profile"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-sm text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-surface-100 hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors"
              >
                <User className="w-3.5 h-3.5" />
                Profile
              </Link>
              <Link
                href="/dashboard/settings"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-sm text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-surface-100 hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors"
              >
                <Settings className="w-3.5 h-3.5" />
                Settings
              </Link>

              <div className="border-t border-surface-100 dark:border-surface-800 mt-1 pt-1">
                <button
                  onClick={() => { setMenuOpen(false); handleSignOut(); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
