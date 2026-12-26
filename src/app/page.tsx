import { redirect } from "next/navigation";
import { getFirstFactoryId } from "@/features/factories/queries";

export default async function HomePage() {
  const factoryId = await getFirstFactoryId();
  redirect(factoryId ? `/f/${factoryId}` : "/access");
}
