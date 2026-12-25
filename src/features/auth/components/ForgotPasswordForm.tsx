"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import Button from "@/components/ui/Button";
import { MailIcon } from "@/components/ui/icons";
import TextField from "@/components/ui/TextField";
import { requestPasswordReset } from "../actions";
import { forgotPasswordSchema, type ForgotPasswordValues } from "../schema";

export default function ForgotPasswordForm() {
  // มีค่าเมื่อส่งคำขอแล้ว ใช้สลับจากฟอร์มเป็นการ์ดบอกให้ไปเปิดอีเมล
  const [sentTo, setSentTo] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  async function onSubmit(values: ForgotPasswordValues) {
    const error = await requestPasswordReset(values);
    if (error) {
      setError(error.field, { message: error.message }, { shouldFocus: true });
    } else {
      setSentTo(values.email);
    }
  }

  if (sentTo) {
    return (
      <div className="mx-auto w-full max-w-110 rounded-2xl border border-line px-8 py-10 text-center">
        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary">
          <MailIcon className="size-8" />
        </div>
        <h1 className="text-headline-4">เปิดอีเมลของคุณ</h1>
        <p className="mt-2 text-body-2 text-foreground-muted">
          เราได้ส่งลิงก์ตั้งรหัสผ่านใหม่ไปยัง{" "}
          <span className="font-medium break-all text-foreground">
            {sentTo}
          </span>{" "}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-110">
      <h1 className="text-headline-2">ลืมรหัสผ่าน</h1>
      <p className="mt-1 text-body-2 text-foreground-muted">
        กรอกอีเมลที่ใช้สมัคร เราจะส่งลิงก์ตั้งรหัสผ่านไปให้
      </p>
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="mt-8 flex flex-col gap-8"
      >
        <TextField
          label="อีเมล"
          icon={<MailIcon />}
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        {errors.root && (
          <p className="rounded-lg bg-danger-light px-3 py-2 text-body-2 text-danger-dark">
            {errors.root.message}
          </p>
        )}
        <Button type="submit" size="large" disabled={isSubmitting}>
          {isSubmitting ? "กำลังส่งอีเมล..." : "ส่งลิงก์ตั้งรหัสผ่าน"}
        </Button>
      </form>
    </div>
  );
}
