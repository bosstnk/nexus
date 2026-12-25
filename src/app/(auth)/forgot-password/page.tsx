import Link from "next/link";
import ForgotPasswordForm from "@/features/auth/components/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <>
      <p className="flex justify-end gap-2 text-body-2 text-foreground-muted">
        จำรหัสผ่านได้แล้ว?
        <Link
          href="/login"
          className="font-medium text-primary hover:text-primary-hover"
        >
          เข้าสู่ระบบ
        </Link>
      </p>

      <ForgotPasswordForm />
    </>
  );
}
