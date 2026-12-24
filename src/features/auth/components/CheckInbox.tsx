import { MailIcon } from "@/components/ui/icons";
import ResendEmail from "./ResendEmail";

type CheckInboxProps = { firstName: string; email: string };

export default function CheckInbox({ firstName, email }: CheckInboxProps) {
  return (
    <div className="mx-auto my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-line">
      <div className="flex flex-col items-center gap-4 border-b border-line px-6 py-8 text-center">
        <div className="flex size-14 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <MailIcon className="size-7" />
        </div>
        <h1 className="text-headline-4">ยืนยันอีเมลเพื่อเปิดใช้งานบัญชี Nexus</h1>
      </div>

      <div className="flex flex-col gap-4 p-6 text-body-2 text-foreground-muted">
        <p className="text-body-1 font-medium break-words text-foreground">
          สวัสดีคุณ {firstName}
        </p>
        <p>ขอบคุณที่สมัครใช้งาน Nexus เหลืออีกเพียงขั้นตอนเดียว</p>
        <p>
          เราส่งอีเมลไปที่{" "}
          <span className="font-medium break-all text-foreground">{email}</span>{" "}
          แล้ว
          <br />
          กดปุ่ม &quot;ยืนยันอีเมล&quot; ในอีเมลนั้นเพื่อเริ่มใช้งาน
        </p>
        <ResendEmail email={email} />
      </div>

      <p className="border-t border-line bg-canvas px-6 py-4 text-center text-body-3 text-foreground-muted">
        © 2026 Nexus
      </p>
    </div>
  );
}
