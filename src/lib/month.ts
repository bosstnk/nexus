// เดือนในระบบเก็บเป็นวันที่ 1 ของเดือน เช่น "2026-11-01"
// JavaScript อ่านเป็นเที่ยงคืน UTC จึงต้องแสดงเป็น UTC ด้วย
const monthFormat = new Intl.DateTimeFormat("th-TH", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  
  export function formatMonth(month: string) {
    return monthFormat.format(new Date(month));
  }
  
  // เดือนล่าสุดขึ้นก่อน เริ่มจากเดือนปัจจุบันตามเวลาไทย
  export function recentMonths(now: Date, count: number) {
    const thaiNow = new Date(now.getTime() + 7 * 60 * 60 * 1000);
    const year = thaiNow.getUTCFullYear();
    const month = thaiNow.getUTCMonth();
  
    return Array.from({ length: count }, (_, i) =>
      new Date(Date.UTC(year, month - i, 1)).toISOString().slice(0, 10),
    );
  }