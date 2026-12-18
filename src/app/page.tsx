import { redirect } from "next/navigation";
import Button from "@/components/ui/Button";
import { logout } from "@/features/auth/actions";
import { getFirstFactoryId } from "@/features/factories/queries";

export default async function HomePage() {
  const factoryId = await getFirstFactoryId();
  if (factoryId) redirect(`/f/${factoryId}`);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-4 text-center">
      <h1 className="text-headline-4">คุณยังไม่ได้อยู่ในโรงงานไหน</h1>
      <p className="text-body-1 text-foreground-secondary">
        ติดต่อผู้ดูแลโรงงานเพื่อขอเข้าใช้งาน
      </p>
      <Button onClick={logout}>ออกจากระบบ</Button>
    </main>
  );
}
