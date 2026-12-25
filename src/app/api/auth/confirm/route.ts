import type { NextRequest } from "next/server";
import { confirmEmail } from "@/features/auth/actions";

// ลิงก์ในอีเมลพามาที่นี่ (supabase/templates/confirmation.html)
export async function GET(request: NextRequest) {
  await confirmEmail(request.nextUrl.searchParams.get("token_hash") ?? "");
}
