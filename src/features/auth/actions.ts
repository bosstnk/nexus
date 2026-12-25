"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  signupSchema,
  type ForgotPasswordValues,
  type ResetPasswordValues,
  type SignupValues,
} from "./schema";

export type LoginState = { error: string; email: string } | null;

export type ResendResult = { ok: boolean; message: string };

// root คือ error ที่ไม่ได้เป็นของช่องไหน (ชื่อนี้ react-hook-form กำหนด)
type RootError = { field: "root"; message: string };

type FormError = RootError | { field: "email"; message: string };

const TOO_MANY_EMAILS = "ส่งอีเมลถี่เกินไป รอ 1 นาทีแล้วลองใหม่อีกครั้ง";

export default async function login(_prev: LoginState, formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error?.code === "invalid_credentials") {
    return { error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง", email };
  } else if (error?.code === "email_not_confirmed") {
    return {
      error: "ยังไม่ได้ยืนยันอีเมล กดปุ่มในอีเมลที่เราส่งไป ถ้าลิงก์หมดอายุให้สมัครอีกครั้ง",
      email,
    };
  } else if (error) {
    return { error: "เข้าสู่ระบบไม่สำเร็จ ลองใหม่อีกครั้ง", email };
  }

  redirect("/");
}

// คืน null เมื่อสมัครสำเร็จและส่งอีเมลยืนยันแล้ว
export async function signup(values: SignupValues): Promise<FormError | null> {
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
  } else if (error?.code === "over_email_send_rate_limit") {
    return { field: "root", message: TOO_MANY_EMAILS };
  } else if (error) {
    return { field: "root", message: "สมัครสมาชิกไม่สำเร็จ ลองใหม่อีกครั้ง" };
  }

  return null;
}

export async function resendConfirmation(email: string): Promise<ResendResult> {
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({ type: "signup", email });
  if (error?.code === "over_email_send_rate_limit") {
    return { ok: false, message: TOO_MANY_EMAILS };
  } else if (error) {
    return { ok: false, message: "ส่งอีเมลไม่สำเร็จ ลองใหม่อีกครั้ง" };
  }

  return { ok: true, message: "ส่งอีเมลใหม่แล้ว" };
}

export async function confirmEmail(tokenHash: string) {
  const supabase = await createClient();
  await supabase.auth.verifyOtp({ type: "email", token_hash: tokenHash });
  redirect("/signup/confirmed");
}

// คืน null เมื่อส่งคำขอสำเร็จ
// อีเมลที่ไม่มีบัญชีก็ได้ null เพราะ Supabase ไม่บอกว่ามีบัญชีไหม
export async function requestPasswordReset(
  values: ForgotPasswordValues,
): Promise<FormError | null> {
  const result = forgotPasswordSchema.safeParse(values);
  if (!result.success) return { field: "root", message: "ข้อมูลไม่ถูกต้อง" };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(
    result.data.email,
  );
  if (error?.code === "over_email_send_rate_limit") {
    return { field: "root", message: TOO_MANY_EMAILS };
  } else if (error) {
    return { field: "root", message: "ส่งอีเมลไม่สำเร็จ ลองใหม่อีกครั้ง" };
  }

  return null;
}

export async function openResetLink(tokenHash: string) {
  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({
    type: "recovery",
    token_hash: tokenHash,
  });
  // ลิงก์เสียต้องไปหน้าอื่น ไม่งั้นคนที่ login ค้างไว้จะได้ฟอร์มตั้งรหัสของบัญชีนั้นแทน
  if (error) redirect("/forgot-password/expired");

  redirect("/reset-password");
}

export async function resetPassword(
  values: ResetPasswordValues,
): Promise<RootError> {
  const result = resetPasswordSchema.safeParse(values);
  if (!result.success) return { field: "root", message: "ข้อมูลไม่ถูกต้อง" };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: result.data.password,
  });
  if (error?.code === "same_password") {
    return { field: "root", message: "รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านเดิม" };
  } else if (error) {
    return { field: "root", message: "บันทึกรหัสผ่านไม่สำเร็จ ลองใหม่อีกครั้ง" };
  }

  redirect("/");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
