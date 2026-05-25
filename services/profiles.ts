import { createClient } from "@/lib/supabase/client";
import type { Profile, ApiResponse, UserRole } from "@/types";

// ============================================
// Profile Services
// ============================================

export async function getAllProfiles(): Promise<ApiResponse<Profile[]>> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .order("full_name", { ascending: true });

  return { data, error: error?.message ?? null };
}

export async function getProfileById(
  userId: string
): Promise<ApiResponse<Profile>> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  return { data, error: error?.message ?? null };
}

export async function updateAvailability(
  userId: string,
  isAvailable: boolean
): Promise<ApiResponse<Profile>> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("profiles")
    .update({
      is_available: isAvailable,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId)
    .select()
    .single();

  return { data, error: error?.message ?? null };
}

export async function updateProfile(
  userId: string,
  updates: Partial<Pick<Profile, "full_name" | "status_message" | "department" | "timezone" | "avatar_url">>
): Promise<ApiResponse<Profile>> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("profiles")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", userId)
    .select()
    .single();

  return { data, error: error?.message ?? null };
}

export async function updateRole(
  userId: string,
  role: UserRole
): Promise<ApiResponse<Profile>> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("profiles")
    .update({ role, updated_at: new Date().toISOString() })
    .eq("id", userId)
    .select()
    .single();

  return { data, error: error?.message ?? null };
}

export async function createProfile(
  profile: Omit<Profile, "created_at" | "updated_at">
): Promise<ApiResponse<Profile>> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("profiles")
    .insert({
      ...profile,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  return { data, error: error?.message ?? null };
}

// ============================================
// Activity Log Services
// ============================================

export async function logActivity(
  userId: string,
  action: string,
  metadata?: Record<string, unknown>
): Promise<void> {
  const supabase = createClient();
  await supabase.from("activity_logs").insert({
    user_id: userId,
    action,
    metadata: metadata ?? null,
  });
}

export async function getRecentActivity(limit = 20) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("activity_logs")
    .select(`*, profile:profiles(full_name, avatar_url, email)`)
    .order("created_at", { ascending: false })
    .limit(limit);

  return { data, error: error?.message ?? null };
}
