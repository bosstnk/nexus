import z from "zod";

export const reportSchema = z.object({
  month: z.iso.date("กรุณาเลือกเดือน"),
  consumption_kwh: z.coerce
    .number("ปริมาณไฟฟ้าต้องเป็นตัวเลข")
    .positive("ปริมาณไฟฟ้าต้องมากกว่า 0"),
  cost: z.coerce.number("ค่าไฟต้องเป็นตัวเลข").positive("ค่าไฟต้องมากกว่า 0"),
});
