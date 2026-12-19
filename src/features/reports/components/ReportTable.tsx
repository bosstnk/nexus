import Link from "next/link";
import { formatMonth } from "@/lib/month";
import DeleteReportButton from "./DeleteReportButton";

type ReportTableProps = {
  factoryId: string;
  reports: {
    id: string;
    month: string;
    consumption_kwh: number;
    cost: number;
    can_edit: boolean | null;
  }[];
};

const bahtFormat = new Intl.NumberFormat("th-TH", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export default function ReportTable({ factoryId, reports }: ReportTableProps) {
  if (reports.length === 0) {
    return (
      <p className="text-body-1 text-foreground-secondary">ยังไม่มีรายงานค่าไฟ</p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-surface">
      <table className="w-full text-body-2">
        <thead className="bg-raised text-foreground-secondary">
          <tr>
            <th className="px-4 py-3 text-left font-medium">เดือน</th>
            <th className="px-4 py-3 text-right font-medium">
              ปริมาณไฟฟ้า (kWh)
            </th>
            <th className="px-4 py-3 text-right font-medium">ค่าไฟ (บาท)</th>
            <th className="px-4 py-3">
              <span className="sr-only">จัดการ</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {reports.map((report) => (
            <tr key={report.id} className="border-t border-line">
              <td className="px-4 py-3">{formatMonth(report.month)}</td>
              <td className="px-4 py-3 text-right font-mono">
                {report.consumption_kwh.toLocaleString("th-TH")}
              </td>
              <td className="px-4 py-3 text-right font-mono">
                {bahtFormat.format(report.cost)}
              </td>
              <td className="px-4 py-3">
                {report.can_edit && (
                  <div className="flex justify-end gap-4">
                    <Link
                      href={`/f/${factoryId}/reports/${report.id}/edit`}
                      aria-label={`แก้ไขรายงาน ${formatMonth(report.month)}`}
                      className="font-medium text-primary hover:underline"
                    >
                      แก้ไข
                    </Link>
                    <DeleteReportButton
                      reportId={report.id}
                      month={report.month}
                    />
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
