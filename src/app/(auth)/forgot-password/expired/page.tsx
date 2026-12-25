import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";

export default function ResetLinkExpiredPage() {
  return (
    <div className="mx-auto w-full max-w-110 rounded-2xl border border-line px-8 py-10 text-center">
      <h1 className="text-headline-4">ลิงก์นี้ใช้ไม่ได้แล้ว</h1>
      <p className="mt-2 text-body-2 text-foreground-muted">
        ลิงก์อาจหมดอายุหรือถูกใช้ไปแล้ว
      </p>
      <Link
        href="/forgot-password"
        className={`${buttonClass("primary", "large")} mt-8 w-full`}
      >
        ขอลิงก์ใหม่
      </Link>
    </div>
  );
}
