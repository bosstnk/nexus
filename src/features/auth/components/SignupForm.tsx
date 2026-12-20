"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Button from "@/components/ui/Button";
import { MailIcon, UserIcon } from "@/components/ui/icons";
import PasswordField from "@/components/ui/PasswordField";
import TextField from "@/components/ui/TextField";
import { signup } from "../actions";
import { signupSchema, type SignupValues } from "../schema";

export default function SignupForm() {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    // ตรวจครั้งแรกตอนออกจากช่อง หลังจากนั้นตรวจทุกครั้งที่พิมพ์
    mode: "onTouched",
  });

  // สมัครสำเร็จ signup จะพาไปหน้าแรกเอง บรรทัดหลังจากนั้นจึงทำงานเฉพาะตอนไม่สำเร็จ
  async function onSubmit(values: SignupValues) {
    const { field, message } = await signup(values);
    setError(field, { message }, { shouldFocus: true });
  }

  return (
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
        <PasswordField
          label="รหัสผ่าน"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <PasswordField
          label="ยืนยันรหัสผ่าน"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
        {errors.root && (
          <p
            role="alert"
            className="rounded-lg bg-danger-light px-3 py-2 text-body-2 text-danger-dark"
          >
            {errors.root.message}
          </p>
        )}
        <Button type="submit" size="large" disabled={isSubmitting}>
          {isSubmitting ? "กำลังสมัครสมาชิก..." : "สมัครสมาชิก"}
        </Button>
      </div>
    </form>
  );
}
