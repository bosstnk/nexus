type ReportTableProps = {
    reports: {
      id: string;
      month: string;
      consumption_kwh: number;
      cost: number;
    }[];
  };
  
  // month จากฐานข้อมูลเป็นวันที่ล้วน JavaScript อ่านเป็นเที่ยงคืน UTC จึงต้องแสดงเป็น UTC ด้วย
  const monthFormat = new Intl.DateTimeFormat("th-TH", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  
  const bahtFormat = new Intl.NumberFormat("th-TH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  
  export default function ReportTable({ reports }: ReportTableProps) {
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
            </tr>
          </thead>
          <tbody>
            {reports.map((report) => (
              <tr key={report.id} className="border-t border-line">
                <td className="px-4 py-3">
                  {monthFormat.format(new Date(report.month))}
                </td>
                <td className="px-4 py-3 text-right font-mono">
                  {report.consumption_kwh.toLocaleString("th-TH")}
                </td>
                <td className="px-4 py-3 text-right font-mono">
                  {bahtFormat.format(report.cost)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }