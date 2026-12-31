import { notFound } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import { getUserName } from "@/features/auth/queries";
import FactorySwitcher from "@/features/factories/components/FactorySwitcher";
import { getMembership, getMyFactories } from "@/features/factories/queries";
import { countPendingRequests } from "@/features/members/queries";

export default async function FactoryLayout({
  children,
  params,
}: LayoutProps<"/f/[factoryId]">) {
  const { factoryId } = await params;
  const membership = await getMembership(factoryId);
  if (!membership) notFound();
  const pendingCount =
    membership.role === "admin" ? await countPendingRequests(factoryId) : 0;
  const factories = await getMyFactories();
  const userName = await getUserName();

  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <Sidebar
        factoryId={factoryId}
        userName={userName}
        role={membership.role}
        pendingCount={pendingCount}
      />
      <div className="min-w-0 flex-1">
        <header className="border-b border-line bg-surface px-6 py-4">
          <FactorySwitcher factoryId={factoryId} factories={factories} />
        </header>
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
