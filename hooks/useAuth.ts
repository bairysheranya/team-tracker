"use client";

import { createClient } from "@/lib/supabase/client";
import { getProfileById } from "@/services/profiles";
import type { Profile } from "@/types";
import type { User } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

interface AuthState {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  error: string | null;
}

export function useAuth() {
  const router = useRouter();
  const supabase = createClient();

  const [state, setState] = useState<AuthState>({
    user: null,
    profile: null,
    loading: true,
    error: null,
  });

  const loadProfile = useCallback(async (userId: string) => {
    const { data, error } = await getProfileById(userId);
    if (data) {
      setState((prev) => ({ ...prev, profile: data, loading: false }));
    } else {
      setState((prev) => ({ ...prev, error: error, loading: false }));
    }
  }, []);

  useEffect(() => {
    // Get initial session
    supabase.auth.getUser().then(({ data: { user } }) => {
      setState((prev) => ({ ...prev, user }));
      if (user) {
        loadProfile(user.id);
      } else {
        setState((prev) => ({ ...prev, loading: false }));
      }
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      const user = session?.user ?? null;
      setState((prev) => ({ ...prev, user }));

      if (event === "SIGNED_IN" && user) {
        await loadProfile(user.id);
        router.refresh();
      } else if (event === "SIGNED_OUT") {
        setState({ user: null, profile: null, loading: false, error: null });
        router.push("/auth/login");
      } else if (event === "TOKEN_REFRESHED") {
        router.refresh();
      }
    });

    return () => subscription.unsubscribe();
  }, [loadProfile, router, supabase.auth]);

  const refreshProfile = useCallback(async () => {
    if (state.user) {
      await loadProfile(state.user.id);
    }
  }, [state.user, loadProfile]);

  const isAdmin = state.profile?.role === "admin";

  return {
    ...state,
    isAdmin,
    refreshProfile,
  };
}
