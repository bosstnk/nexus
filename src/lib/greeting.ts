export function greetingFor(date: Date) {
  // เวลาไทยคือ UTC+7 ตลอดปี
  const hour = (date.getUTCHours() + 7) % 24;

  if (hour < 12) return "สวัสดีตอนเช้า";
  if (hour < 18) return "สวัสดีตอนบ่าย";
  return "สวัสดีตอนเย็น";
}
