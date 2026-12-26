import { createClient } from "@/lib/supabase/server";
import type { Enums } from "@/lib/supabase/database.types";

export type FactoryRole = Enums<"factory_role">;

export async function getMembership(factoryId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("factory_members")
    .select("role, factories(id, name)")
    .eq("factory_id", factoryId)
    .maybeSingle();

  if (error?.code === "22P02") return null;
  if (error) throw error;
  return data;
}

export async function getFirstFactoryId() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("factory_members")
    .select("factory_id,factories(name)")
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
