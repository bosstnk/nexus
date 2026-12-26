import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";
import { roleNames } from "@/features/factories/roleNames";
import { cancelRequest, requestAccess } from "../actions";
import { getFactoryAccess, type FactoryAccess } from "../queries";
import AccessButton from "./AccessButton";

export default async function FactoryAccessList() {
  const factories = await getFactoryAccess();

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div className="space-y-2">
        <h1 className="text-headline-4">สิทธิ์ของฉัน</h1>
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
    </div>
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
