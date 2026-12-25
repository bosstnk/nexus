"use client";
import Link from "next/link";
import { useActionState } from "react";
import login from "../actions";
import Button from "@/components/ui/Button";
import { MailIcon } from "@/components/ui/icons";
import PasswordField from "@/components/ui/PasswordField";
import TextField from "@/components/ui/TextField";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(login, null);
  return (
    <form action={formAction} className="mt-8 flex flex-col gap-5">
      <TextField
        label="อีเมล"
        icon={<MailIcon />}
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@nexus.co.th"
        defaultValue={state?.email}
      />
      <PasswordField
        label="รหัสผ่าน"
        name="password"
        required
        autoComplete="current-password"
        placeholder="••••••••"
      />
      <Link
        href="/forgot-password"
        className="self-end text-body-2 text-primary hover:text-primary-hover"
      >
        ลืมรหัสผ่าน?
      </Link>
      {state && (
        <p className="rounded-lg bg-danger-light px-3 py-2 text-body-2 text-danger-dark">
          {state.error}
        </p>
      )}
      <Button type="submit" size="large" disabled={pending}>
        {pending ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
      </Button>
    </form>
  );
}
