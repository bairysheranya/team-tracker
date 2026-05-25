import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AdminClient from "@/components/dashboard/AdminClient";

export const metadata: Metadata = { title: "Admin | TeamPulse" };

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("profiles").select("*").eq("id", user.id).single();

  // Only admins can view this page
  if (profile?.role !== "admin") redirect("/dashboard");

  const { data: allProfiles } = await supabase
    .from("profiles").select("*").order("created_at");

  return <AdminClient profiles={allProfiles ?? []} currentUserId={user.id} />;
}
