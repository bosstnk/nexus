"use client";

import { useActionState, useRef } from "react";
import Button from "@/components/ui/Button";
import { removeMember } from "../actions";

type RemoveMemberButtonProps = {
  factoryId: string;
  userId: string;
  name: string;
};

export default function RemoveMemberButton({
  factoryId,
  userId,
  name,
}: RemoveMemberButtonProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, formAction, pending] = useActionState(
    removeMember.bind(null, factoryId, userId),
    null,
  );

  return (
    <>
      <Button
        variant="outline"
        className="shrink-0"
        onClick={() => dialogRef.current?.showModal()}
      >
        ถอดออก
      </Button>
      <dialog
        ref={dialogRef}
        className="m-auto w-96 rounded-xl border border-line bg-surface p-6 text-left text-foreground backdrop:bg-scrim"
      >
        <form action={formAction} className="flex flex-col gap-4">
          <h2 className="text-body-1 font-medium">ถอด {name} ออกจากโรงงาน?</h2>
          <p className="text-body-2 text-foreground-secondary">
            คนนี้จะไม่เห็นข้อมูลของโรงงานนี้อีก ถ้าจะกลับมาต้องส่งคำขอใหม่
          </p>
          {state && (
            <p className="rounded-lg bg-danger-light px-3 py-2 text-body-2 text-danger-dark">
              {state.error}
            </p>
          )}
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => dialogRef.current?.close()}
            >
              ยกเลิก
            </Button>
            <Button type="submit" variant="danger" disabled={pending}>
              {pending ? "กำลังถอด..." : "ถอดออก"}
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
