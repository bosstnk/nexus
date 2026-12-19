"use server";

import { createClient } from "@/lib/supabase/server";
import { refresh } from "next/cache";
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

function readValues(formData: FormData) {
  return {
    month: String(formData.get("month") ?? ""),
    consumption_kwh: String(formData.get("consumption_kwh") ?? ""),
    cost: String(formData.get("cost") ?? ""),
  };
}

function getErrorMessage(code: string) {
  return errorMessages[code] ?? "บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง";
}

export async function createReport(
  factoryId: string,
  _prev: ReportFormState,
  formData: FormData,
): Promise<ReportFormState> {
  const values = readValues(formData);
  const result = reportSchema.safeParse(values);
  if (!result.success) return { error: result.error.issues[0].message, values };

  const supabase = await createClient();
  const { error } = await supabase
    .from("electricity_reports")
    .insert({ factory_id: factoryId, ...result.data });

  if (error) return { error: getErrorMessage(error.code), values };

  redirect(`/f/${factoryId}/reports`);
}

export async function updateReport(
  factoryId: string,
  reportId: string,
  _prev: ReportFormState,
  formData: FormData,
): Promise<ReportFormState> {
  const values = readValues(formData);
  const result = reportSchema.safeParse(values);
  if (!result.success) return { error: result.error.issues[0].message, values };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("electricity_reports")
    .update(result.data)
    .eq("id", reportId)
    .select("id");

  if (error) return { error: getErrorMessage(error.code), values };
  // RLS ไม่ให้แก้ จะได้ 0 แถวโดยไม่มี error
  if (data.length === 0) {
    return { error: "แก้รายงานนี้ไม่ได้แล้ว อาจเกิน 24 ชั่วโมงหรือถูกลบไป", values };
  }

  redirect(`/f/${factoryId}/reports`);
}

export async function deleteReport(
  reportId: string,
): Promise<{ error: string } | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("electricity_reports")
    .delete()
    .eq("id", reportId)
    .select("id");

  if (error) return { error: "ลบไม่สำเร็จ ลองใหม่อีกครั้ง" };
  // RLS ไม่ให้ลบ จะได้ 0 แถวโดยไม่มี error
  if (data.length === 0) {
    return { error: "ลบรายงานนี้ไม่ได้แล้ว อาจเกิน 24 ชั่วโมงหรือถูกลบไปแล้ว" };
  }

  refresh();
  return null;
}
