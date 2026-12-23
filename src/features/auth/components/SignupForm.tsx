"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import Button from "@/components/ui/Button";
import { CheckIcon, MailIcon, UserIcon } from "@/components/ui/icons";
import PasswordField from "@/components/ui/PasswordField";
import TextField from "@/components/ui/TextField";
import { signup } from "../actions";
import { signupSchema, type SignupValues } from "../schema";
import CheckInbox from "./CheckInbox";
import PasswordStrength from "./PasswordStrength";

export default function SignupForm() {
  // มีค่าเมื่อสมัครสำเร็จแล้ว ใช้สลับจากฟอร์มเป็นการ์ดบอกให้ไปเปิดอีเมล
  const [sentTo, setSentTo] = useState<{
    firstName: string;
    email: string;
  } | null>(null);
  const {
    register,
    control,
    getValues,
    trigger,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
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

  async function onSubmit(values: SignupValues) {
    const error = await signup(values);
    if (error) {
      setError(error.field, { message: error.message }, { shouldFocus: true });
    } else {
      setSentTo({ firstName: values.firstName, email: values.email });
    }
  }

  if (sentTo) return <CheckInbox {...sentTo} />;

  return (
    <div>
      <h1 className="text-headline-2">สมัครสมาชิก</h1>
      <p className="mt-1 text-body-2 text-foreground-muted">
        สร้างบัญชี Nexus ของคุณ
      </p>
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="mt-8 grid gap-x-6 gap-y-8 sm:grid-cols-2"
      >
        <TextField
          label="ชื่อ"
          icon={<UserIcon />}
          autoComplete="given-name"
          error={errors.firstName?.message}
          {...register("firstName")}
        />
        <TextField
          label="นามสกุล"
          icon={<UserIcon />}
          autoComplete="family-name"
          error={errors.lastName?.message}
          {...register("lastName")}
        />
        <div className="flex flex-col gap-8 sm:col-span-2">
          <TextField
            label="อีเมล"
            icon={<MailIcon />}
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...register("email")}
          />
          <div className="flex flex-col gap-2">
            {/* ไม่ส่ง error เพราะรายการกฎข้างล่างบอกอยู่แล้วว่าขาดข้อไหน */}
            <PasswordField
              label="รหัสผ่าน"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.password)}
              {...register("password", { onChange: recheckConfirmPassword })}
            />
            <PasswordStrength password={password} />
          </div>
          <div className="relative">
            <PasswordField
              label="ยืนยันรหัสผ่าน"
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
            {isSubmitting ? "กำลังสมัครสมาชิก..." : "สมัครสมาชิก"}
          </Button>
        </div>
      </form>
    </div>
  );
}
