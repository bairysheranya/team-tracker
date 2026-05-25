import { createClient } from "@/lib/supabase/client";
import type { ApiResponse } from "@/types";

// ============================================
// Auth Services
// ============================================

export async function signUp(
  email: string,
  password: string,
  fullName: string
): Promise<ApiResponse<{ message: string }>> {
  const supabase = createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${window.location.origin}/auth/callback`,
    },
  });

  if (error) return { data: null, error: error.message };
  return {
    data: { message: "Check your email to confirm your account." },
    error: null,
  };
}

export async function signIn(
  email: string,
  password: string
): Promise<ApiResponse<{ message: string }>> {
  const supabase = createClient();

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) return { data: null, error: error.message };
  return { data: { message: "Signed in successfully." }, error: null };
}

export async function signOut(): Promise<ApiResponse<void>> {
  const supabase = createClient();
  const { error } = await supabase.auth.signOut();

  if (error) return { data: null, error: error.message };
  return { data: undefined, error: null };
}

export async function getCurrentUser() {
  const supabase = createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  return { user, error };
}

export async function resetPassword(
  email: string
): Promise<ApiResponse<{ message: string }>> {
  const supabase = createClient();

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/auth/reset-password`,
  });

  if (error) return { data: null, error: error.message };
  return {
    data: { message: "Password reset link sent to your email." },
    error: null,
  };
}
