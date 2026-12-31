import { createClient } from "@/lib/supabase/server";
import type { Enums } from "@/lib/supabase/database.types";
import { getUserId } from "@/features/auth/queries";

export type FactoryRole = Enums<"factory_role">;

export async function getMembership(factoryId: string) {
  const userId = await getUserId();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("factory_members")
    .select("role")
    .eq("factory_id", factoryId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error?.code === "22P02") return null;
  if (error) throw error;
  return data;
}

export async function getMyFactories() {
  const userId = await getUserId();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("factory_members")
    .select("factories(id, name)")
    .eq("user_id", userId)
    .order("factories(name)");

  if (error) throw error;
  return data.map((membership) => membership.factories);
}

export async function getFirstFactoryId() {
  const userId = await getUserId();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("factory_members")
    .select("factory_id,factories(name)")
    .eq("user_id", userId)
    .order("factories(name)")
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data?.factory_id;
}

export async function canWrite(factoryId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("factories")
    .select("can_write")
    .eq("id", factoryId)
    .maybeSingle();

  if (error) throw error;
  return data?.can_write ?? false;
}
