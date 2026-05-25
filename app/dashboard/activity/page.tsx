import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import ActivityPageClient from "@/components/dashboard/ActivityPageClient";

export const metadata: Metadata = { title: "Activity | TeamPulse" };

export default async function ActivityPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  return <ActivityPageClient />;
}
