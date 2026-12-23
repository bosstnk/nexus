"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { signupSchema, type SignupValues } from "./schema";

export type LoginState = { error: string; email: string } | null;

// root คือ error ที่ไม่ได้เป็นของช่องไหน (ชื่อนี้ react-hook-form กำหนด)
type SignupError = { field: "email" | "root"; message: string };

export default async function login(_prev: LoginState, formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error?.code === "invalid_credentials") {
    return { error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง", email };
  } else if (error) {
    return { error: "เข้าสู่ระบบไม่สำเร็จ ลองใหม่อีกครั้ง", email };
  }

  redirect("/");
}

// คืน null เมื่อสมัครสำเร็จและส่งอีเมลยืนยันแล้ว
export async function signup(
  values: SignupValues,
): Promise<SignupError | null> {
  // ฟอร์มตรวจมาแล้ว แต่ต้องตรวจอีกครั้งเพราะมีคนยิงตรงเข้ามาได้
  const result = signupSchema.safeParse(values);
  if (!result.success) return { field: "root", message: "ข้อมูลไม่ถูกต้อง" };

  const { firstName, lastName, email, password } = result.data;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: `${firstName} ${lastName}` } },
  });
  // อีเมลซ้ำ Supabase คืน error หรือผู้ใช้หลอกที่ identities ว่าง ขึ้นกับการตั้งค่า
  const isEmailTaken =
    error?.code === "user_already_exists" ||
    data.user?.identities?.length === 0;
  if (isEmailTaken) {
    return { field: "email", message: "อีเมลนี้ถูกใช้งานแล้ว" };
  } else if (error) {
    return { field: "root", message: "สมัครสมาชิกไม่สำเร็จ ลองใหม่อีกครั้ง" };
  }

  return null;
}

export async function confirmEmail(tokenHash: string) {
  const supabase = await createClient();
  await supabase.auth.verifyOtp({ type: "email", token_hash: tokenHash });
  redirect("/signup/confirmed");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
