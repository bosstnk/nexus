import { createClient } from "@/lib/supabase/server";

export async function getUserName() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims.user_metadata?.full_name ?? "";
}
