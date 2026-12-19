"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { reportSchema } from "./schema";

const errorMessages: Record<string, string> = {
  "23505": "เดือนนี้มีรายงานอยู่แล้ว",
  "42501": "คุณไม่มีสิทธิ์บันทึกรายงานของโรงงานนี้",
};

export type ReportFormState = {
  error: string;
  values: { month: string; consumption_kwh: string; cost: string };
} | null;

export async function createReport(
  factoryId: string,
  _prev: ReportFormState,
  formData: FormData,
): Promise<ReportFormState> {
  const values = {
    month: String(formData.get("month") ?? ""),
    consumption_kwh: String(formData.get("consumption_kwh") ?? ""),
    cost: String(formData.get("cost") ?? ""),
  };

  const result = reportSchema.safeParse(values);
  if (!result.success) return { error: result.error.issues[0].message, values };
  const supabase = await createClient();
  const { error } = await supabase
    .from("electricity_reports")
    .insert({ factory_id: factoryId, ...result.data });

  if (error) {
    const message = errorMessages[error.code] ?? "บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง";
    return { error: message, values };
  }

  redirect(`/f/${factoryId}/reports`);
}
