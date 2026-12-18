import { describe, expect, it } from "vitest";
import { formatMonth, recentMonths } from "./month";

describe("formatMonth", () => {
  it("แสดงเป็นเดือนไทยและปี พ.ศ.", () => {
    expect(formatMonth("2026-11-01")).toBe("พฤศจิกายน 2569");
  });
});

describe("recentMonths", () => {
  it("ย้อนข้ามปีได้", () => {
    const now = new Date("2026-02-15T12:00:00+07:00");
    expect(recentMonths(now, 3)).toEqual([
      "2026-02-01",
      "2026-01-01",
      "2025-12-01",
    ]);
  });

  it("ตีหนึ่งของวันที่ 1 ตามเวลาไทย นับเป็นเดือนใหม่แล้ว", () => {
    const now = new Date("2026-12-01T01:00:00+07:00");
    expect(recentMonths(now, 1)).toEqual(["2026-12-01"]);
  });
});