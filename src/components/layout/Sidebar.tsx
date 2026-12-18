import Link from "next/link";
import Button from "@/components/ui/Button";
import { logout } from "@/features/auth/actions";
import type { FactoryRole } from "@/features/factories/queries";

const roleNames: Record<FactoryRole, string> = {
  viewer: "ดูอย่างเดียว",
  member: "บันทึกข้อมูล",
  admin: "ผู้ดูแล",
};

type SidebarProps = {
  factoryId: string;
  userName: string;
  role: FactoryRole;
};

export default function Sidebar({ factoryId, userName, role }: SidebarProps) {
  return (
    <aside className="flex flex-col gap-6 border-b border-line bg-surface p-4 md:sticky md:top-0 md:h-dvh md:w-64 md:border-r md:border-b-0">
      <p className="px-3 text-headline-5 text-primary">Nexus</p>

      <nav>
        <Link
          href={`/f/${factoryId}`}
          className="block rounded-lg px-3 py-2 text-body-1 hover:bg-raised focus-visible:outline-2 focus-visible:outline-primary"
        >
          หน้าหลัก
        </Link>
      </nav>

      <div className="flex flex-col gap-3 md:mt-auto">
        <div className="px-3">
          <p className="text-body-1 font-medium">{userName}</p>
          <p className="text-body-2 text-foreground-muted">{roleNames[role]}</p>
        </div>
        <Button variant="outline" onClick={logout}>
          ออกจากระบบ
        </Button>
      </div>
    </aside>
  );
}
