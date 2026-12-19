"use client";

import { useActionState } from "react";
import Link from "next/link";
import Button, { buttonClass } from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { formatMonth } from "@/lib/month";
import type { ReportFormState } from "../actions";

type ReportFormProps = {
  action: (
    prev: ReportFormState,
    formData: FormData,
  ) => Promise<ReportFormState>;
  factoryId: string;
  months: string[];
  report?: { month: string; consumption_kwh: number; cost: number };
};

export default function ReportForm({
  action,
  factoryId,
  months,
  report,
}: ReportFormProps) {
  const [state, formAction, pending] = useActionState(action, null);
  const values = state?.values ?? report;

  return (
    <form
      action={formAction}
      className="flex max-w-md flex-col gap-4 rounded-xl border border-line bg-surface p-6"
    >
      <label className="flex flex-col gap-1 text-body-2 text-foreground-secondary">
        เดือน
        {/* key ทำให้ช่องนี้จำเดือนที่เลือกไว้ได้ หลังบันทึกไม่ผ่าน */}
        <Select
          key={values?.month}
          name="month"
          required
          defaultValue={values?.month ?? ""}
        >
          <option value="" disabled>
            เลือกเดือน
          </option>
          {months.map((month) => (
            <option key={month} value={month}>
              {formatMonth(month)}
            </option>
          ))}
        </Select>
      </label>
      <label className="flex flex-col gap-1 text-body-2 text-foreground-secondary">
        ปริมาณไฟฟ้า (kWh)
        <Input
          name="consumption_kwh"
          type="number"
          step="any"
          required
          defaultValue={values?.consumption_kwh}
        />
      </label>
      <label className="flex flex-col gap-1 text-body-2 text-foreground-secondary">
        ค่าไฟ (บาท)
        <Input
          name="cost"
          type="number"
          step="any"
          required
          defaultValue={values?.cost}
        />
      </label>
      {state && (
        <p
          role="alert"
          className="rounded-lg bg-danger-light px-3 py-2 text-body-2 text-danger-dark"
        >
          {state.error}
        </p>
      )}
      <div className="flex justify-end gap-3">
        <Link
          href={`/f/${factoryId}/reports`}
          className={buttonClass("outline")}
        >
          ยกเลิก
        </Link>
        <Button type="submit" disabled={pending}>
          {pending ? "กำลังบันทึก..." : "บันทึก"}
        </Button>
      </div>
    </form>
  );
}
