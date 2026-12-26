"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type ActionResult = { error: string } | null;

export async function requestAccess(factoryId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("join_requests")
    .insert({ factory_id: factoryId });
  if (error) {
    if (error.code === "23505") {
      return { error: "ส่งคำขอไปแล้ว รอผู้ดูแลอนุมัติ" };
    }
    if (error.code === "42501") {
      return { error: "คุณอยู่ในโรงงานนี้แล้ว" };
    }
    return { error: "ทำรายการไม่สำเร็จ ลองใหม่อีกครั้ง" };
  }

  refresh();
  return null;
}

export async function cancelRequest(requestId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("join_requests")
    .delete()
    .eq("id", requestId)
    .select("id");

  if (error) return { error: "ทำรายการไม่สำเร็จ ลองใหม่อีกครั้ง" };
  if (data.length === 0) {
    return { error: "คำขอนี้ถูกตอบหรือยกเลิกไปแล้ว" };
  }
  refresh();
  return null;
}
