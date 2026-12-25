"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import Button from "@/components/ui/Button";
import { CheckIcon } from "@/components/ui/icons";
import PasswordField from "@/components/ui/PasswordField";
import { resetPassword } from "../actions";
import { resetPasswordSchema, type ResetPasswordValues } from "../schema";
import PasswordStrength from "./PasswordStrength";

export default function ResetPasswordForm() {
  const {
    register,
    control,
    getValues,
    trigger,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    // ตรวจครั้งแรกตอนออกจากช่อง หลังจากนั้นตรวจทุกครั้งที่พิมพ์
    mode: "onTouched",
  });
  const [password = "", confirmPassword = ""] = useWatch({
    control,
    name: ["password", "confirmPassword"],
  });
  const isMatch = confirmPassword !== "" && confirmPassword === password;

  // แก้รหัสผ่านทีหลัง ต้องตรวจช่องยืนยันใหม่ ไม่งั้นข้อความเดิมจะค้างอยู่
  function recheckConfirmPassword() {
    if (getValues("confirmPassword")) trigger("confirmPassword");
  }

  // สำเร็จแล้ว action พาเข้าแอปเอง
  async function onSubmit(values: ResetPasswordValues) {
    const error = await resetPassword(values);
    if (error) setError(error.field, { message: error.message });
  }

  return (
    <div className="mx-auto w-full max-w-110">
      <h1 className="text-headline-2">ตั้งรหัสผ่านใหม่</h1>
      <p className="mt-1 text-body-2 text-foreground-muted">
        ใช้รหัสผ่านนี้เข้าสู่ระบบครั้งต่อไป
      </p>
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="mt-8 flex flex-col gap-8"
      >
        <div className="flex flex-col gap-2">
          {/* ไม่ส่ง error เพราะรายการกฎข้างล่างบอกอยู่แล้วว่าขาดข้อไหน */}
          <PasswordField
            label="รหัสผ่านใหม่"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            {...register("password", { onChange: recheckConfirmPassword })}
          />
          <PasswordStrength password={password} />
        </div>
        <div className="relative">
          <PasswordField
            label="ยืนยันรหัสผ่านใหม่"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />
          {isMatch && (
            <p className="absolute top-full mt-1 flex items-center gap-1 text-body-3 text-primary">
              <CheckIcon className="size-3" />
              รหัสผ่านตรงกัน
            </p>
          )}
        </div>
        {errors.root && (
          <p className="rounded-lg bg-danger-light px-3 py-2 text-body-2 text-danger-dark">
            {errors.root.message}
          </p>
        )}
        <Button type="submit" size="large" disabled={isSubmitting}>
          {isSubmitting ? "กำลังบันทึก..." : "บันทึกรหัสผ่าน"}
        </Button>
      </form>
    </div>
  );
}
