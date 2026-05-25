// ============================================
// Core Database Types
// ============================================

export type UserRole = "admin" | "member" | "viewer";
export type AvailabilityStatus = "available" | "busy";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  role: UserRole;
  is_available: boolean;
  status_message: string | null;
  department: string | null;
  timezone: string | null;
  created_at: string;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  action: string;
  metadata: Record<string, unknown> | null;
  created_at: string;
  profile?: Profile;
}

// ============================================
// Supabase Database Schema Types
// ============================================

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, "created_at" | "updated_at"> & {
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Omit<Profile, "id" | "created_at">>;
      };
      activity_logs: {
        Row: ActivityLog;
        Insert: Omit<ActivityLog, "id" | "created_at"> & {
          created_at?: string;
        };
        Update: never;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      user_role: UserRole;
    };
  };
}

// ============================================
// UI / Component Types
// ============================================

export interface TeamStats {
  total: number;
  available: number;
  busy: number;
  availabilityRate: number;
}

export interface FilterState {
  search: string;
  role: UserRole | "all";
  status: AvailabilityStatus | "all";
  department: string | "all";
}

export interface SidebarLink {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  adminOnly?: boolean;
}

export interface Toast {
  id: string;
  type: "success" | "error" | "info" | "warning";
  message: string;
}

// ============================================
// API Response Types
// ============================================

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}

export interface UpdateAvailabilityPayload {
  userId: string;
  isAvailable: boolean;
}

// ============================================
// Realtime Payload Types
// ============================================

export interface RealtimeProfilePayload {
  eventType: "INSERT" | "UPDATE" | "DELETE";
  new: Profile;
  old: Profile | null;
}
