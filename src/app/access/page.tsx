import { getUserName } from "@/features/auth/queries";
import AccessButton from "@/features/access/components/AccessButton";
import { requestAccess, cancelRequest } from "@/features/access/actions";
import { logout } from "@/features/auth/actions";
import Link from "next/link";
import { roleNames } from "@/features/factories/roleNames";
import Button, { buttonClass } from "@/components/ui/Button";
import {
  getFactoryAccess,
  type FactoryAccess,
} from "@/features/access/queries";
export default async function AccessPage() {
  const factories = await getFactoryAccess();
  const userName = await getUserName();

  return (
    <>
      <header className="flex items-center justify-between gap-4 border-b border-line bg-surface px-6 py-4">
        <p className="text-headline-5 text-primary">Nexus</p>
        <div className="flex items-center gap-4">
          <p className="text-body-1">{userName}</p>
          <Button variant="outline" onClick={logout}>
            ออกจากระบบ
          </Button>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
        <div className="space-y-2">
          <h1 className="text-headline-3">สิทธิ์ของฉัน</h1>
          <p className="text-body-1 text-foreground-secondary">
            เลือกโรงงานที่ต้องการเข้าใช้งาน
          </p>
        </div>
        <ul className="flex flex-col gap-3">
          {factories.map((factory) => (
            <li
              key={factory.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-surface p-4"
            >
              <p className="text-body-1 font-medium">{factory.name}</p>
              <FactoryStatus factory={factory} />
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}

function FactoryStatus({ factory }: { factory: FactoryAccess }) {
  if (factory.role) {
    return (
      <div className="flex items-center gap-3">
        <span className="text-body-2 text-foreground-muted">
          {roleNames[factory.role]}
        </span>
        <Link href={`/f/${factory.id}`} className={buttonClass()}>
          เข้าโรงงาน
        </Link>
      </div>
    );
  }
  if (factory.request?.status === "pending") {
    return (
      <div className="flex items-center gap-3">
        <span className="rounded-full bg-warning-light px-3 py-1 text-body-2 text-warning-dark">
          รออนุมัติ
        </span>
        <AccessButton
          variant="outline"
          action={cancelRequest.bind(null, factory.request.id)}
        >
          ยกเลิกคำขอ
        </AccessButton>
      </div>
    );
  }
  if (factory.request?.status === "rejected") {
    return (
      <div className="flex items-center gap-3">
        <span className="rounded-full bg-danger-light px-3 py-1 text-body-2 text-danger-dark">
          ไม่ได้รับอนุมัติ
        </span>
        <AccessButton action={requestAccess.bind(null, factory.id)}>
          ขออีกครั้ง
        </AccessButton>
      </div>
    );
  }
  return (
    <AccessButton action={requestAccess.bind(null, factory.id)}>
      ขอเข้าใช้งาน
    </AccessButton>
  );
}
