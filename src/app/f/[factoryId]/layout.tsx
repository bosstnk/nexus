import { notFound } from "next/navigation";
import { getMembership } from "@/features/factories/queries";

export default async function FactoryLayout({
  children,
  params,
}: LayoutProps<"/f/[factoryId]">) {
  const { factoryId } = await params;
  const membership = await getMembership(factoryId);
  if (!membership) notFound();

  return (
    <div>
      <p>
        {membership.factories.name} ({membership.role})
      </p>
      {children}
    </div>
  );
}