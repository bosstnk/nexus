import z from "zod";

export const signupSchema = z
  .object({
    firstName: z.string().trim().min(1, "กรุณากรอกชื่อ"),
    lastName: z.string().trim().min(1, "กรุณากรอกนามสกุล"),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, "กรุณากรอกอีเมล")
      .pipe(z.email("รูปแบบอีเมลไม่ถูกต้อง")),
    password: z
      .string()
      .min(8, "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร")
      .regex(/[A-Z]/, "ต้องมีตัวพิมพ์ใหญ่อย่างน้อย 1 ตัว")
      .regex(/[0-9]/, "ต้องมีตัวเลขอย่างน้อย 1 ตัว")
      .regex(/[^A-Za-z0-9]/, "ต้องมีอักขระพิเศษอย่างน้อย 1 ตัว"),
    confirmPassword: z.string().min(1, "กรุณายืนยันรหัสผ่าน"),
  })
  .refine((form) => form.password === form.confirmPassword, {
    error: "รหัสผ่านไม่ตรงกัน",
    path: ["confirmPassword"],
  });

export type SignupValues = z.infer<typeof signupSchema>;
