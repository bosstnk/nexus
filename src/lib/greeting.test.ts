import { describe, expect, it } from "vitest";
import { greetingFor } from "./greeting";

describe("greetingFor", () => {
  it.each([
    ["00:00", "สวัสดีตอนเช้า"],
    ["11:59", "สวัสดีตอนเช้า"],
    ["12:00", "สวัสดีตอนบ่าย"],
    ["17:59", "สวัสดีตอนบ่าย"],
    ["18:00", "สวัสดีตอนเย็น"],
  ])("เวลาไทย %s ทักว่า %s", (time, greeting) => {
    const result = greetingFor(new Date(`2026-12-18T${time}:00+07:00`));
    expect(result).toBe(greeting);
  });
});
