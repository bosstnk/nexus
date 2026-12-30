"use server";

import { refresh } from "next/cache";
import type { FactoryRole } from "@/features/factories/queries";
import { createClient } from "@/lib/supabase/server";

type ActionResult = { error: string } | null;

export async function approveRequest(
  requestId: string,
  role: FactoryRole,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: approved, error } = await supabase.rpc("approve_join_request", {
    request_id: requestId,
    new_role: role,
  });

  if (error) return { error: "อนุมัติไม่สำเร็จ ลองใหม่อีกครั้ง" };
  // ฟังก์ชันคืน null เมื่อไม่มีคำขอที่อนุมัติได้
  if (!approved) return { error: "คำขอนี้ถูกตอบหรือยกเลิกไปแล้ว" };

  refresh();
  return null;
}

export async function rejectRequest(requestId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("join_requests")
    .update({ status: "rejected" })
    .eq("id", requestId)
    .select("id");

  if (error) return { error: "ปฏิเสธไม่สำเร็จ ลองใหม่อีกครั้ง" };
  // RLS ไม่ให้แก้ จะได้ 0 แถวโดยไม่มี error
  if (data.length === 0) return { error: "คำขอนี้ถูกตอบหรือยกเลิกไปแล้ว" };

  refresh();
  return null;
}

export async function changeRole(
  factoryId: string,
  userId: string,
  role: FactoryRole,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("factory_members")
    .update({ role })
    .eq("factory_id", factoryId)
    .eq("user_id", userId)
    .select("user_id");

  if (error) return { error: "เปลี่ยนสิทธิ์ไม่สำเร็จ ลองใหม่อีกครั้ง" };
  if (data.length === 0) return { error: "เปลี่ยนสิทธิ์ของคนนี้ไม่ได้" };

  refresh();
  return null;
}

export async function removeMember(
  factoryId: string,
  userId: string,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("factory_members")
    .delete()
    .eq("factory_id", factoryId)
    .eq("user_id", userId)
    .select("user_id");

  if (error) return { error: "ถอดไม่สำเร็จ ลองใหม่อีกครั้ง" };
  if (data.length === 0) {
    return { error: "ถอดคนนี้ไม่ได้ อาจถูกถอดไปแล้ว" };
  }

  refresh();
  return null;
}
