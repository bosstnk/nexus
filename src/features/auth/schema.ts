import z from "zod";

// ใช้ทั้งตรวจรหัสผ่านและแสดงรายการกฎในหน้าสมัคร
export const passwordRules = [
  { label: "8 ตัวอักษรขึ้นไป", pattern: /.{8,}/ },
  { label: "มีตัวพิมพ์ใหญ่", pattern: /[A-Z]/ },
  { label: "มีตัวเลข", pattern: /[0-9]/ },
  { label: "มีอักขระพิเศษ", pattern: /[^A-Za-z0-9]/ },
];

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "กรุณากรอกอีเมล")
  .pipe(z.email("รูปแบบอีเมลไม่ถูกต้อง"));

export const signupSchema = z
  .object({
    firstName: z.string().trim().min(1, "กรุณากรอกชื่อ"),
    lastName: z.string().trim().min(1, "กรุณากรอกนามสกุล"),
    email: emailSchema,
    password: z
      .string()
      .refine(
        (password) =>
          passwordRules.every((rule) => rule.pattern.test(password)),
        "รหัสผ่านยังไม่ครบตามกฎ",
      ),
    confirmPassword: z.string().min(1, "กรุณายืนยันรหัสผ่าน"),
  })
  .refine((form) => form.password === form.confirmPassword, {
    error: "รหัสผ่านไม่ตรงกัน",
    path: ["confirmPassword"],
  });

export type SignupValues = z.infer<typeof signupSchema>;

export const forgotPasswordSchema = z.object({ email: emailSchema });

export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
