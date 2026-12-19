"use client";

import { useActionState, useId, useRef } from "react";
import Button from "@/components/ui/Button";
import { formatMonth } from "@/lib/month";
import { deleteReport } from "../actions";

type DeleteReportButtonProps = {
  reportId: string;
  month: string;
};

export default function DeleteReportButton({
  reportId,
  month,
}: DeleteReportButtonProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [state, formAction, pending] = useActionState(
    deleteReport.bind(null, reportId),
    null,
  );

  return (
    <>
      <button
        type="button"
        aria-label={`ลบรายงาน ${formatMonth(month)}`}
        onClick={() => dialogRef.current?.showModal()}
        className="cursor-pointer font-medium text-danger hover:underline"
      >
        ลบ
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="m-auto w-96 rounded-xl border border-line bg-surface p-6 text-left text-foreground backdrop:bg-scrim"
      >
        <form action={formAction} className="flex flex-col gap-4">
          <h2 id={titleId} className="text-body-1 font-medium">
            ลบรายงาน {formatMonth(month)}?
          </h2>
          <p className="text-body-2 text-foreground-secondary">
            ลบแล้วเรียกคืนไม่ได้
          </p>
          {state && (
            <p
              role="alert"
              className="rounded-lg bg-danger-light px-3 py-2 text-body-2 text-danger-dark"
            >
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
              {pending ? "กำลังลบ..." : "ลบ"}
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
