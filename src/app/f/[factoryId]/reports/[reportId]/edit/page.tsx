import { notFound } from "next/navigation";
import { updateReport } from "@/features/reports/actions";
import ReportForm from "@/features/reports/components/ReportForm";
import { getElectricityReport } from "@/features/reports/queries";
import { recentMonths } from "@/lib/month";

export default async function EditReportPage({
  params,
}: PageProps<"/f/[factoryId]/reports/[reportId]/edit">) {
  const { factoryId, reportId } = await params;
  const report = await getElectricityReport(factoryId, reportId);
  if (!report?.can_edit) notFound();

  // รายงานที่เก่ากว่า 36 เดือนต้องมีเดือนของตัวเองให้เลือก ไม่งั้นช่องเดือนจะเปลี่ยนเป็นเดือนอื่นเอง
  const months = recentMonths(new Date(), 36);
  if (!months.includes(report.month)) months.push(report.month);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-headline-4">แก้ไขรายงานค่าไฟ</h1>
      <ReportForm
        action={updateReport.bind(null, factoryId, reportId)}
        factoryId={factoryId}
        months={months}
        report={report}
      />
    </div>
  );
}
