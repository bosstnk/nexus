import Sidebar from "@/components/layout/Sidebar";
import FactoryAccessList from "@/features/access/components/FactoryAccessList";
import { getUserName } from "@/features/auth/queries";

// สำหรับคนที่ยังไม่มีโรงงาน คนที่มีแล้วใช้ /f/[factoryId]/access
export default async function AccessPage() {
  const userName = await getUserName();

  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <Sidebar userName={userName} />
      <main className="min-w-0 flex-1 p-6">
        <FactoryAccessList />
      </main>
    </div>
  );
}
