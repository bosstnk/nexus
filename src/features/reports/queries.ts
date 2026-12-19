import { createClient } from "@/lib/supabase/server";

export async function getElectricityReports(factoryId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("electricity_reports")
    .select("id, month, consumption_kwh, cost")
    .eq("factory_id", factoryId)
    .order("month", { ascending: false });

  if (error) throw error;
  return data;
}
