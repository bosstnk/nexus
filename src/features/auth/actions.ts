"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export type LoginState = { error: string; email: string } | null;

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

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
