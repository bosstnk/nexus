import Link from "next/link";
import LoginForm from "@/features/auth/components/LoginForm";

export default function LoginPage() {
  return (
    <>
      <p className="flex justify-end gap-2 text-body-2 text-foreground-muted">
        ยังไม่มีบัญชี?
        <Link
          href="/signup"
          className="font-medium text-primary hover:text-primary-hover"
        >
          สมัครสมาชิก
        </Link>
      </p>

      <div className="mx-auto my-auto w-full max-w-110">
        <h1 className="text-headline-2">เข้าสู่ระบบ</h1>
        <p className="mt-1 text-body-2 text-foreground-muted">
          เข้าใช้งานระบบข้อมูลโรงงานของคุณ
        </p>
        <LoginForm />
      </div>

      <p className="text-body-3 text-foreground-muted">© 2026 Nexus · v1.0</p>
    </>
  );
}
