import { describe, it, expect } from "vitest";
import z from "zod";
import { passwordRules, resetPasswordSchema, signupSchema } from "./schema";

const form = {
  firstName: "สมชาย",
  lastName: "ใจดี",
  email: "somchai@nexus.test",
  password: "Example#1234",
  confirmPassword: "Example#1234",
};

function errorsOf(changes: object) {
  const result = signupSchema.safeParse({ ...form, ...changes });
  return result.success ? {} : z.flattenError(result.error).fieldErrors;
}

describe("signup schema", () => {
  it("ตัดช่องว่างของชื่อ และทำอีเมลเป็นตัวเล็ก", () => {
    const result = signupSchema.parse({
      ...form,
      firstName: " สมชาย ",
      email: " Somchai@Nexus.test ",
    });
    expect(result.firstName).toBe("สมชาย");
    expect(result.email).toBe("somchai@nexus.test");
  });

  it.each([
    ["firstName", "   ", "กรุณากรอกชื่อ"],
    ["lastName", "", "กรุณากรอกนามสกุล"],
    ["email", "", "กรุณากรอกอีเมล"],
    ["email", "somchai", "รูปแบบอีเมลไม่ถูกต้อง"],
    ["confirmPassword", "", "กรุณายืนยันรหัสผ่าน"],
    ["confirmPassword", "Example#9999", "รหัสผ่านไม่ตรงกัน"],
  ])("%s เป็น %o ได้ข้อความ %s", (name, value, message) => {
    expect(errorsOf({ [name]: value })).toEqual({
      [name]: expect.arrayContaining([message]),
    });
  });

  it.each([
    ["Ex#1234", "8 ตัวอักษรขึ้นไป"],
    ["example#1234", "มีตัวพิมพ์ใหญ่"],
    ["Example#abcd", "มีตัวเลข"],
    ["Example1234", "มีอักขระพิเศษ"],
  ])("รหัสผ่าน %s ไม่ผ่าน เพราะขาดแค่ข้อ %s", (password, label) => {
    expect(errorsOf({ password, confirmPassword: password })).toEqual({
      password: ["รหัสผ่านยังไม่ครบตามกฎ"],
    });
    const missing = passwordRules.filter(
      (rule) => !rule.pattern.test(password),
    );
    expect(missing.map((rule) => rule.label)).toEqual([label]);
  });

  it("บอกว่ารหัสผ่านไม่ตรงกัน แม้ช่องอื่นยังผิดอยู่", () => {
    const errors = errorsOf({ email: "", confirmPassword: "Example#9999" });
    expect(errors).toEqual({
      email: ["กรุณากรอกอีเมล"],
      confirmPassword: ["รหัสผ่านไม่ตรงกัน"],
    });
  });
});

describe("reset password schema", () => {
  it.each([
    ["Example#1234", "Example#1234", true],
    ["Example#1234", "Example#9999", false],
    ["example", "example", false],
  ])("รหัส %s ยืนยันด้วย %s ผ่านไหม %s", (password, confirmPassword, ok) => {
    const result = resetPasswordSchema.safeParse({ password, confirmPassword });
    expect(result.success).toBe(ok);
  });
});
