import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatDistanceToNow, format } from "date-fns";

// ============================================
// className utility
// ============================================
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ============================================
// Date / Time Utilities
// ============================================
export function formatRelativeTime(date: string | Date): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function formatDateTime(date: string | Date): string {
  return format(new Date(date), "MMM d, yyyy 'at' h:mm a");
}

export function formatTime(date: string | Date): string {
  return format(new Date(date), "h:mm a");
}

// ============================================
// Avatar URL Generator
// ============================================
export function getAvatarUrl(
  name: string,
  avatarUrl?: string | null
): string {
  if (avatarUrl) return avatarUrl;
  const encoded = encodeURIComponent(name || "User");
  return `https://ui-avatars.com/api/?name=${encoded}&background=6366f1&color=ffffff&bold=true&size=128`;
}

// ============================================
// String Utilities
// ============================================
export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength) + "…";
}

// ============================================
// Stats Calculator
// ============================================
export function calculateTeamStats(profiles: { is_available: boolean }[]) {
  const total = profiles.length;
  const available = profiles.filter((p) => p.is_available).length;
  const busy = total - available;
  const availabilityRate = total > 0 ? Math.round((available / total) * 100) : 0;

  return { total, available, busy, availabilityRate };
}

// ============================================
// Role utilities
// ============================================
export function getRoleBadgeColor(role: string): string {
  switch (role) {
    case "admin":
      return "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300";
    case "member":
      return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300";
    case "viewer":
      return "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400";
    default:
      return "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400";
  }
}

// ============================================
// Debounce
// ============================================
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
