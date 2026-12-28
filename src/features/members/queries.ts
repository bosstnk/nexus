import { createClient } from "@/lib/supabase/server";

export async function getPendingRequests(factoryId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("join_requests")
    .select("id, created_at, profiles(full_name, email)")
    .eq("factory_id", factoryId)
    .eq("status", "pending")
    .order("created_at");

  if (error) throw error;
  return data;
}

export async function countPendingRequests(factoryId: string) {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("join_requests")
    .select("id", { count: "exact", head: true })
    .eq("factory_id", factoryId)
    .eq("status", "pending");

  if (error) throw error;
  return count ?? 0;
}

export type PendingRequest = Awaited<
  ReturnType<typeof getPendingRequests>
>[number];
