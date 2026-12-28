import { createClient } from "@/lib/supabase/server";

export async function getUserName() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims.user_metadata?.full_name ?? "";
}

export async function getUserEmail() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims.email;
}

export async function getUserId() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data) throw new Error("ยังไม่ได้ login");
  return data.claims.sub;
}
