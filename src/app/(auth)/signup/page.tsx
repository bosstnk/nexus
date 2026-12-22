import Link from "next/link";
import SignupForm from "@/features/auth/components/SignupForm";

export default function SignupPage() {
  return (
    <>
      <p className="flex justify-end gap-2 text-body-2 text-foreground-muted">
        มีบัญชีอยู่แล้ว?
        <Link
          href="/login"
          className="font-medium text-primary hover:text-primary-hover"
        >
          เข้าสู่ระบบ
        </Link>
      </p>

      <div>
        <h1 className="text-headline-2">สมัครสมาชิก</h1>
        <p className="mt-1 text-body-2 text-foreground-muted">
          สร้างบัญชี Nexus ของคุณ
        </p>
        <SignupForm />
      </div>
    </>
  );
}
