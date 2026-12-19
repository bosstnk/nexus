import { createClient } from "@/lib/supabase/server";

export async function getElectricityReports(factoryId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("electricity_reports")
    .select("id, month, consumption_kwh, cost, can_edit")
    .eq("factory_id", factoryId)
    .order("month", { ascending: false });

  if (error) throw error;
  return data;
}

export async function getElectricityReport(
  factoryId: string,
  reportId: string,
) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("electricity_reports")
    .select("month, consumption_kwh, cost, can_edit")
    .eq("factory_id", factoryId)
    .eq("id", reportId)
    .maybeSingle();

  if (error?.code === "22P02") return null;
  if (error) throw error;
  return data;
}
