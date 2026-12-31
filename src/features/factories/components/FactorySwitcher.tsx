"use client";

import { useRouter } from "next/navigation";
import Select from "@/components/ui/Select";

type FactorySwitcherProps = {
  factoryId: string;
  factories: { id: string; name: string }[];
};

export default function FactorySwitcher({
  factoryId,
  factories,
}: FactorySwitcherProps) {
  const router = useRouter();

  return (
    <Select
      defaultValue={factoryId}
      // ไปหน้าหลักเสมอ เพราะหน้าเดิมอาจเปิดไม่ได้ในโรงงานใหม่
      onChange={(event) => router.push(`/f/${event.target.value}`)}
    >
      {factories.map((factory) => (
        <option key={factory.id} value={factory.id}>
          {factory.name}
        </option>
      ))}
    </Select>
  );
}
