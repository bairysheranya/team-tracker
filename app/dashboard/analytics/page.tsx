import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AnalyticsClient from "@/components/dashboard/AnalyticsClient";

export const metadata: Metadata = { title: "Analytics | TeamPulse" };

export default async function AnalyticsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  // Fetch all profiles for analytics
  const { data: profiles } = await supabase.from("profiles").select("*");

  return <AnalyticsClient profiles={profiles ?? []} />;
}
