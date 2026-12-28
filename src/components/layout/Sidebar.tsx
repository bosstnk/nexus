import NavLink from "@/components/layout/NavLink";
import Button from "@/components/ui/Button";
import { logout } from "@/features/auth/actions";
import type { FactoryRole } from "@/features/factories/queries";
import { roleNames } from "@/features/factories/roleNames";

type SidebarProps = {
  userName: string;
  // ไม่มีเมื่ออยู่นอกโรงงาน เช่น หน้า /access
  factoryId?: string;
  role?: FactoryRole;
  pendingCount?: number;
};

export default function Sidebar({
  userName,
  factoryId,
  role,
  pendingCount = 0,
}: SidebarProps) {
  return (
    <aside className="flex flex-col gap-6 border-b border-line bg-surface p-4 md:sticky md:top-0 md:h-dvh md:w-64 md:border-r md:border-b-0">
      <p className="px-3 text-headline-5 text-primary">Nexus</p>

      <nav className="flex flex-col gap-1">
        {factoryId && (
          <>
            <NavLink href={`/f/${factoryId}`}>หน้าหลัก</NavLink>
            <NavLink href={`/f/${factoryId}/reports`}>รายงานค่าไฟ</NavLink>
            {role === "admin" && (
              <NavLink href={`/f/${factoryId}/members`}>
                <span className="flex items-center justify-between">
                  สมาชิก
                  {pendingCount > 0 && (
                    <span className="min-w-6 rounded-full bg-warning px-2 text-center text-body-2 text-foreground">
                      {pendingCount}
                    </span>
                  )}
                </span>
              </NavLink>
            )}
          </>
        )}
        <NavLink href={factoryId ? `/f/${factoryId}/access` : "/access"}>
          สิทธิ์ของฉัน
        </NavLink>
      </nav>

      <div className="flex flex-col gap-3 md:mt-auto">
        <div className="px-3">
          <p className="text-body-1 font-medium">{userName}</p>
          {role && (
            <p className="text-body-2 text-foreground-muted">
              {roleNames[role]}
            </p>
          )}
        </div>
        <Button variant="outline" onClick={logout}>
          ออกจากระบบ
        </Button>
      </div>
    </aside>
  );
}
