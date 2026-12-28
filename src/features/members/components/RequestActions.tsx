"use client";

import { useActionState, useState } from "react";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import type { FactoryRole } from "@/features/factories/queries";
import { roleNames } from "@/features/factories/roleNames";
import { approveRequest, rejectRequest } from "../actions";

export default function RequestActions({ requestId }: { requestId: string }) {
  const [role, setRole] = useState<FactoryRole>("viewer");
  const [approveState, approve, approving] = useActionState(
    approveRequest.bind(null, requestId, role),
    null,
  );
  const [rejectState, reject, rejecting] = useActionState(
    rejectRequest.bind(null, requestId),
    null,
  );
  const pending = approving || rejecting;
  const error = approveState?.error ?? rejectState?.error;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap justify-between gap-3">
        {/* อยู่นอก form เพราะ React ล้างค่าใน form หลัง action จบ */}
        <Select
          value={role}
          onChange={(event) => setRole(event.target.value as FactoryRole)}
        >
          {Object.entries(roleNames).map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </Select>
        <form className="flex gap-3">
          <Button
            type="submit"
            variant="outline"
            formAction={reject}
            disabled={pending}
          >
            ปฏิเสธ
          </Button>
          <Button type="submit" formAction={approve} disabled={pending}>
            อนุมัติ
          </Button>
        </form>
      </div>
      {error && (
        <p className="text-right text-body-2 text-danger-dark">{error}</p>
      )}
    </div>
  );
}
