import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";
import { CheckIcon } from "@/components/ui/icons";
import { getUserEmail } from "@/features/auth/queries";

export default async function SignupConfirmedPage() {
  // ยืนยันสำเร็จแล้วระบบ login ให้เลย ถ้าไม่มีคน login อยู่แปลว่าลิงก์ใช้ไม่ได้
  const email = await getUserEmail();

  return (
    <div className="mx-auto my-auto w-full max-w-110 rounded-2xl border border-line px-8 py-10 text-center">
      {email ? (
        <>
          <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary">
            <CheckIcon className="size-8" />
          </div>
          <h1 className="text-headline-4">ยืนยันอีเมลแล้ว</h1>
          <Link
            href="/"
            className={`${buttonClass("primary", "large")} mt-8 w-full`}
          >
            เริ่มต้นใช้งาน
          </Link>
        </>
      ) : (
        <>
          <h1 className="text-headline-4">ลิงก์นี้ใช้ไม่ได้แล้ว</h1>
          <p className="mt-2 text-body-2 text-foreground-muted">
            ลิงก์อาจหมดอายุหรือถูกใช้ไปแล้ว
            <br />
            ถ้ายังไม่เคยยืนยันอีเมล ให้สมัครอีกครั้ง
          </p>
          <Link
            href="/login"
            className={`${buttonClass("primary", "large")} mt-8 w-full`}
          >
            ไปหน้าเข้าสู่ระบบ
          </Link>
        </>
      )}
    </div>
  );
}
