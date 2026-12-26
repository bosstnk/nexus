import { type FactoryRole } from "./queries";

export const roleNames: Record<FactoryRole, string> = {
  viewer: "ดูอย่างเดียว",
  member: "บันทึกข้อมูล",
  admin: "ผู้ดูแล",
};
