"use client";

import { useState, type ChangeEvent } from "react";
import Select from "@/components/ui/Select";
import type { FactoryRole } from "@/features/factories/queries";
import { roleNames } from "@/features/factories/roleNames";
import { changeRole } from "../actions";

type RoleSelectProps = {
  factoryId: string;
  userId: string;
  role: FactoryRole;
};

export default function RoleSelect({
  factoryId,
  userId,
  role,
}: RoleSelectProps) {
  const [selected, setSelected] = useState(role);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    const newRole = event.target.value as FactoryRole;
    setSelected(newRole);
    setError("");
    setIsSaving(true);
    try {
      const result = await changeRole(factoryId, userId, newRole);
      if (result) {
        setSelected(role);
        setError(result.error);
      }
    } catch {
      // เน็ตหลุดระหว่างบันทึก
      setSelected(role);
      setError("เปลี่ยนสิทธิ์ไม่สำเร็จ ลองใหม่อีกครั้ง");
    }
    setIsSaving(false);
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <Select value={selected} onChange={handleChange} disabled={isSaving}>
        {Object.entries(roleNames).map(([value, name]) => (
          <option key={value} value={value}>
            {name}
          </option>
        ))}
      </Select>
      {error && <p className="text-body-2 text-danger-dark">{error}</p>}
    </div>
  );
}
