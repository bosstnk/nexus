import { notFound } from "next/navigation";
import { canWrite } from "@/features/factories/queries";
import { createReport } from "@/features/reports/actions";
import ReportForm from "@/features/reports/components/ReportForm";
import { recentMonths } from "@/lib/month";

export default async function NewReportPage({
  params,
}: PageProps<"/f/[factoryId]/reports/new">) {
  const { factoryId } = await params;
  if (!(await canWrite(factoryId))) notFound();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-headline-4">เพิ่มรายงานค่าไฟ</h1>
      <ReportForm
        action={createReport.bind(null, factoryId)}
        factoryId={factoryId}
        months={recentMonths(new Date(), 36)}
      />
    </div>
  );
}
