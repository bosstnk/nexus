import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";
import { canWrite } from "@/features/factories/queries";
import ReportTable from "@/features/reports/components/ReportTable";
import { getElectricityReports } from "@/features/reports/queries";

export default async function ReportsPage({
  params,
}: PageProps<"/f/[factoryId]/reports">) {
  const { factoryId } = await params;
  const reports = await getElectricityReports(factoryId);
  const canAdd = await canWrite(factoryId);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-headline-4">รายงานค่าไฟ</h1>
        {canAdd && (
          <Link href={`/f/${factoryId}/reports/new`} className={buttonClass()}>
            เพิ่มรายงาน
          </Link>
        )}
      </div>
      <ReportTable factoryId={factoryId} reports={reports} />
    </div>
  );
}
