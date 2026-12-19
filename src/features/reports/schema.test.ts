import { describe, it, expect } from "vitest";
import { reportSchema } from "./schema";

const form = {
  month: "2026-01-01",
  consumption_kwh: "20000",
  cost: "10000",
};

describe("report schema", () => {
  it("แปลงข้อความจากฟอร์มเป็นตัวเลข", () => {
    expect(reportSchema.parse(form)).toEqual({
      month: "2026-01-01",
      consumption_kwh: 20000,
      cost: 10000,
    });
  });

  it.each([
    [{ month: "" }, "กรุณาเลือกเดือน"],
    [{ consumption_kwh: "" }, "ปริมาณไฟฟ้าต้องมากกว่า 0"],
    [{ consumption_kwh: "abc" }, "ปริมาณไฟฟ้าต้องเป็นตัวเลข"],
    [{ cost: "-5" }, "ค่าไฟต้องมากกว่า 0"],
  ])("ค่า %o ได้ข้อความ %s", (wrong, message) => {
    const result = reportSchema.safeParse({ ...form, ...wrong });
    expect(result.error?.issues[0].message).toBe(message);
  });
});
