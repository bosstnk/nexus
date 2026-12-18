import { createClient } from "@/lib/supabase/server";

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
    .from("factories")
    .select("id")
    .order("name")
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data?.id;
}