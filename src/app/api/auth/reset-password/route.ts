import type { NextRequest } from "next/server";
import { openResetLink } from "@/features/auth/actions";

// ลิงก์ในอีเมลพามาที่นี่ (supabase/templates/recovery.html)
export async function GET(request: NextRequest) {
  await openResetLink(request.nextUrl.searchParams.get("token_hash") ?? "");
}
