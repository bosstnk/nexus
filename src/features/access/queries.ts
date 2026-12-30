import { createClient } from "@/lib/supabase/server";
import { getUserId } from "@/features/auth/queries";

export async function getFactoryAccess() {
  const userId = await getUserId();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("factories")
    .select("id, name, factory_members(role), join_requests(id, status)")
    .eq("factory_members.user_id", userId)
    .order("name")
    .order("created_at", { referencedTable: "join_requests", ascending: false })
    .limit(1, { referencedTable: "join_requests" });

  if (error) throw error;
  return data.map((factory) => ({
    id: factory.id,
    name: factory.name,
    role: factory.factory_members[0]?.role,
    request: factory.join_requests[0],
  }));
}

export type FactoryAccess = Awaited<
  ReturnType<typeof getFactoryAccess>
>[number];
