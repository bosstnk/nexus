import ReportTable from "@/features/reports/components/ReportTable";
import { getElectricityReports } from "@/features/reports/queries";

export default async function ReportsPage({
  params,
}: PageProps<"/f/[factoryId]/reports">) {
  const { factoryId } = await params;
  const reports = await getElectricityReports(factoryId);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-headline-4">รายงานค่าไฟ</h1>
      <ReportTable reports={reports} />
    </div>
  );
}